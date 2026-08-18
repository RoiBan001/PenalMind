import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryFailedError, Repository } from 'typeorm';
import { KeycloakAdminService } from '../auth/keycloak-admin.service';
import { Persona } from './entities/persona.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';

const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class PersonasService {
  constructor(
    @InjectRepository(Persona)
    private readonly personasRepository: Repository<Persona>,
    private readonly keycloakAdminService: KeycloakAdminService,
  ) {}

  async create(dto: CreatePersonaDto): Promise<Persona> {
    await this.assertCorreoDisponible(dto.correo);
    const persona = this.personasRepository.create(dto);
    return this.personasRepository.save(persona);
  }

  findAll(): Promise<Persona[]> {
    return this.personasRepository.find({
      relations: { usuario: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Persona> {
    const persona = await this.personasRepository.findOne({
      where: { id },
      relations: { usuario: true },
    });
    if (!persona) {
      throw new NotFoundException('Persona no encontrada');
    }
    return persona;
  }

  findByIds(ids: string[]): Promise<Persona[]> {
    return this.personasRepository.find({ where: { id: In(ids) } });
  }

  async update(id: string, dto: UpdatePersonaDto): Promise<Persona> {
    const persona = await this.findOne(id);

    if (dto.correo && dto.correo !== persona.correo) {
      await this.assertCorreoDisponible(dto.correo);
    }

    const rolAnterior = persona.rol;
    Object.assign(persona, dto);
    const guardada = await this.personasRepository.save(persona);

    if (dto.rol && dto.rol !== rolAnterior && persona.usuario) {
      await this.keycloakAdminService.updateRole(
        persona.usuario.keycloakId,
        rolAnterior,
        dto.rol,
      );
    }

    return guardada;
  }

  async remove(id: string): Promise<void> {
    const persona = await this.findOne(id);
    try {
      await this.personasRepository.remove(persona);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as unknown as { driverError?: { code?: string } }).driverError
          ?.code === POSTGRES_FOREIGN_KEY_VIOLATION
      ) {
        throw new ConflictException(
          'No se puede eliminar: esta persona tiene una cuenta de usuario vinculada. Elimina primero el usuario.',
        );
      }
      throw error;
    }
  }

  private async assertCorreoDisponible(correo: string): Promise<void> {
    const existente = await this.personasRepository.findOne({
      where: { correo },
    });
    if (existente) {
      throw new ConflictException('Ya existe una persona con ese correo');
    }
  }
}
