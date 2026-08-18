import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KeycloakAdminService } from '../auth/keycloak-admin.service';
import { PersonasService } from '../personas/personas.service';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SetEnabledDto } from './dto/set-enabled.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
    private readonly personasService: PersonasService,
    private readonly keycloakAdminService: KeycloakAdminService,
  ) {}

  findAll(): Promise<Usuario[]> {
    return this.usuariosRepository.find({
      relations: { persona: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOne({
      where: { id },
      relations: { persona: true },
    });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuario;
  }

  // Resuelve la cuenta local a partir del "sub" del token de Keycloak
  // (el mismo id que identifica al usuario dentro de Keycloak). Se usa para
  // saber a que Persona corresponde quien esta haciendo la peticion, por
  // ejemplo para calcular a que expedientes tiene acceso.
  findByKeycloakId(keycloakId: string): Promise<Usuario | null> {
    return this.usuariosRepository.findOne({
      where: { keycloakId },
      relations: { persona: true },
    });
  }

  async link(personaId: string, dto: CreateUsuarioDto): Promise<Usuario> {
    const persona = await this.personasService.findOne(personaId);
    if (persona.usuario) {
      throw new ConflictException(
        'Esta persona ya tiene una cuenta de usuario vinculada',
      );
    }

    const usernameExistente = await this.usuariosRepository.findOne({
      where: { username: dto.username },
    });
    if (usernameExistente) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }

    const keycloakId = await this.keycloakAdminService.createUser({
      username: dto.username,
      email: persona.correo,
      firstName: persona.nombre,
      lastName: persona.apellido,
      tempPassword: dto.tempPassword,
      role: persona.rol,
    });

    try {
      const usuario = this.usuariosRepository.create({
        keycloakId,
        username: dto.username,
        enabled: true,
        personaId: persona.id,
      });
      return await this.usuariosRepository.save(usuario);
    } catch (error) {
      await this.keycloakAdminService
        .deleteUser(keycloakId)
        .catch(() => undefined);
      throw error;
    }
  }

  async resetPassword(id: string, dto: ResetPasswordDto): Promise<void> {
    const usuario = await this.findOne(id);
    await this.keycloakAdminService.resetPassword(
      usuario.keycloakId,
      dto.tempPassword,
    );
  }

  async setEnabled(id: string, dto: SetEnabledDto): Promise<Usuario> {
    const usuario = await this.findOne(id);
    await this.keycloakAdminService.setEnabled(usuario.keycloakId, dto.enabled);
    usuario.enabled = dto.enabled;
    return this.usuariosRepository.save(usuario);
  }

  async remove(id: string): Promise<void> {
    const usuario = await this.findOne(id);
    await this.keycloakAdminService.deleteUser(usuario.keycloakId);
    await this.usuariosRepository.remove(usuario);
  }
}
