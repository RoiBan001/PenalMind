import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, QueryFailedError, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { Role } from '../auth/role.enum';
import { ClientesService } from '../clientes/clientes.service';
import { PersonasService } from '../personas/personas.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { Persona } from '../personas/entities/persona.entity';
import { Expediente } from './entities/expediente.entity';
import { CreateExpedienteDto } from './dto/create-expediente.dto';
import { UpdateExpedienteDto } from './dto/update-expediente.dto';

const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';
const RELATIONS = {
  cliente: true,
  abogadoResponsable: true,
  compartidos: true,
} as const;

@Injectable()
export class ExpedientesService {
  constructor(
    @InjectRepository(Expediente)
    private readonly expedientesRepository: Repository<Expediente>,
    private readonly clientesService: ClientesService,
    private readonly personasService: PersonasService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async create(
    dto: CreateExpedienteDto,
    author: AuthenticatedUser,
  ): Promise<Expediente> {
    await this.clientesService.findOne(dto.clienteId);
    await this.assertResponsableValido(dto.abogadoResponsableId);
    const compartidos = await this.resolveCompartidos(dto.compartidosIds);

    const expediente = this.expedientesRepository.create({
      ...dto,
      compartidos,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    return this.expedientesRepository.save(expediente);
  }

  async findAllForUser(
    user: AuthenticatedUser,
    clienteId?: string,
  ): Promise<Expediente[]> {
    if (user.roles.includes(Role.ADMIN)) {
      return this.expedientesRepository.find({
        where: clienteId ? { clienteId } : {},
        relations: RELATIONS,
        order: { createdAt: 'DESC' },
      });
    }

    const persona = await this.resolvePersona(user);
    if (!persona) return [];

    const query = this.expedientesRepository
      .createQueryBuilder('expediente')
      .leftJoinAndSelect('expediente.cliente', 'cliente')
      .leftJoinAndSelect('expediente.abogadoResponsable', 'abogadoResponsable')
      .leftJoinAndSelect('expediente.compartidos', 'compartidos')
      .where(
        new Brackets((qb) => {
          qb.where('expediente.abogadoResponsableId = :personaId', {
            personaId: persona.id,
          }).orWhere((qb2) => {
            const subQuery = qb2
              .subQuery()
              .select('ec.expediente_id')
              .from('expediente_compartidos', 'ec')
              .where('ec.persona_id = :personaId')
              .getQuery();
            return `expediente.id IN ${subQuery}`;
          });
        }),
      )
      .setParameter('personaId', persona.id);

    if (clienteId) {
      query.andWhere('expediente.clienteId = :clienteId', { clienteId });
    }

    return query.orderBy('expediente.createdAt', 'DESC').getMany();
  }

  async findOneForUser(
    id: string,
    user: AuthenticatedUser,
  ): Promise<Expediente> {
    const expediente = await this.findByIdOrFail(id);
    if (!(await this.canView(expediente, user))) {
      throw new ForbiddenException('No tienes acceso a este expediente');
    }
    return expediente;
  }

  async update(
    id: string,
    dto: UpdateExpedienteDto,
    user: AuthenticatedUser,
  ): Promise<Expediente> {
    const expediente = await this.findByIdOrFail(id);
    if (!(await this.canManage(expediente, user))) {
      throw new ForbiddenException(
        'Solo el responsable del expediente o un administrador pueden editarlo',
      );
    }

    if (dto.clienteId) {
      await this.clientesService.findOne(dto.clienteId);
    }
    if (dto.abogadoResponsableId) {
      await this.assertResponsableValido(dto.abogadoResponsableId);
    }
    if (dto.compartidosIds) {
      expediente.compartidos = await this.resolveCompartidos(
        dto.compartidosIds,
      );
    }

    const { compartidosIds: _compartidosIds, ...rest } = dto;
    Object.assign(expediente, rest);
    return this.expedientesRepository.save(expediente);
  }

  async remove(id: string): Promise<void> {
    const expediente = await this.findByIdOrFail(id);
    try {
      await this.expedientesRepository.remove(expediente);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as unknown as { driverError?: { code?: string } }).driverError
          ?.code === POSTGRES_FOREIGN_KEY_VIOLATION
      ) {
        throw new ConflictException(
          'No se puede eliminar: este expediente tiene reportes o documentos asociados.',
        );
      }
      throw error;
    }
  }

  // --- Usado por ReportesService/DocumentosService para heredar visibilidad ---

  async assertCanView(id: string, user: AuthenticatedUser): Promise<Expediente> {
    return this.findOneForUser(id, user);
  }

  async assertCanContribute(
    id: string,
    user: AuthenticatedUser,
  ): Promise<Expediente> {
    const expediente = await this.findByIdOrFail(id);
    if (!(await this.canContribute(expediente, user))) {
      throw new ForbiddenException('No tienes acceso a este expediente');
    }
    return expediente;
  }

  async getAccessibleExpedienteIds(
    user: AuthenticatedUser,
  ): Promise<string[] | 'all'> {
    if (user.roles.includes(Role.ADMIN)) return 'all';
    const expedientes = await this.findAllForUser(user);
    return expedientes.map((e) => e.id);
  }

  // --- Helpers internos ---

  private async findByIdOrFail(id: string): Promise<Expediente> {
    const expediente = await this.expedientesRepository.findOne({
      where: { id },
      relations: RELATIONS,
    });
    if (!expediente) {
      throw new NotFoundException('Expediente no encontrado');
    }
    return expediente;
  }

  private async resolvePersona(
    user: AuthenticatedUser,
  ): Promise<Persona | null> {
    const usuario = await this.usuariosService.findByKeycloakId(user.sub);
    return usuario?.persona ?? null;
  }

  private async canView(
    expediente: Expediente,
    user: AuthenticatedUser,
  ): Promise<boolean> {
    if (user.roles.includes(Role.ADMIN)) return true;
    const persona = await this.resolvePersona(user);
    if (!persona) return false;
    if (expediente.abogadoResponsableId === persona.id) return true;
    return expediente.compartidos.some((p) => p.id === persona.id);
  }

  // Editar metadata del expediente y administrar con quien se comparte:
  // solo el responsable o un admin.
  private async canManage(
    expediente: Expediente,
    user: AuthenticatedUser,
  ): Promise<boolean> {
    if (user.roles.includes(Role.ADMIN)) return true;
    const persona = await this.resolvePersona(user);
    return Boolean(persona) && expediente.abogadoResponsableId === persona!.id;
  }

  // Agregar actuaciones/reportes/documentos: responsable, admin, o un
  // abogado (no asistente) con el que se haya compartido el expediente.
  private async canContribute(
    expediente: Expediente,
    user: AuthenticatedUser,
  ): Promise<boolean> {
    if (user.roles.includes(Role.ADMIN)) return true;
    const persona = await this.resolvePersona(user);
    if (!persona) return false;
    if (expediente.abogadoResponsableId === persona.id) return true;
    const compartidoConEsta = expediente.compartidos.some(
      (p) => p.id === persona.id,
    );
    return compartidoConEsta && persona.rol === Role.ABOGADO;
  }

  private async assertResponsableValido(personaId: string): Promise<void> {
    const persona = await this.personasService.findOne(personaId);
    if (persona.rol === Role.ASISTENTE) {
      throw new ConflictException(
        'El responsable de un expediente debe ser abogado o administrador',
      );
    }
  }

  private async resolveCompartidos(ids?: string[]): Promise<Persona[]> {
    if (!ids || ids.length === 0) return [];
    const personas = await this.personasService.findByIds(ids);
    if (personas.length !== ids.length) {
      throw new NotFoundException(
        'Una o mas personas para compartir no existen',
      );
    }
    return personas;
  }
}
