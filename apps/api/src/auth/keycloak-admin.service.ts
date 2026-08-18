import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import KeycloakAdminClient, {
  NetworkError,
} from '@keycloak/keycloak-admin-client';
import { Role } from './role.enum';

interface CreateKeycloakUserParams {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  tempPassword: string;
  role: Role;
}

@Injectable()
export class KeycloakAdminService implements OnModuleInit {
  private client!: KeycloakAdminClient;
  private realmName!: string;
  private baseUrl!: string;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit(): void {
    const issuer = new URL(
      this.configService.getOrThrow<string>('KEYCLOAK_ISSUER'),
    );
    this.realmName = issuer.pathname.replace(/^\/realms\//, '');
    this.baseUrl = issuer.origin;
    this.client = new KeycloakAdminClient({
      baseUrl: this.baseUrl,
      realmName: this.realmName,
    });
  }

  // No usamos client.auth(): con grantType client_credentials Keycloak no
  // devuelve refresh_token (no hay sesion de usuario que refrescar), y esa
  // libreria intenta decodificarlo igual (undefined.split('.') -> crash).
  // Pedimos el token nosotros mismos y solo seteamos el access token.
  private async authenticate(): Promise<void> {
    const tokenUrl = `${this.baseUrl}/realms/${this.realmName}/protocol/openid-connect/token`;
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.configService.getOrThrow<string>('KEYCLOAK_CLIENT_ID'),
        client_secret: this.configService.getOrThrow<string>(
          'KEYCLOAK_CLIENT_SECRET',
        ),
      }),
    });
    if (!response.ok) {
      throw new InternalServerErrorException(
        `No se pudo autenticar el service account de Keycloak (HTTP ${response.status}). Revisa que 'Service accounts roles' este habilitado en el client y tenga los roles manage-users/view-users/query-users de realm-management.`,
      );
    }
    const data = (await response.json()) as { access_token: string };
    this.client.setAccessToken(data.access_token);
  }

  async createUser(params: CreateKeycloakUserParams): Promise<string> {
    await this.authenticate();

    let id: string;
    try {
      ({ id } = await this.client.users.create({
        realm: this.realmName,
        username: params.username,
        email: params.email,
        firstName: params.firstName,
        lastName: params.lastName,
        enabled: true,
        emailVerified: true,
        credentials: [
          { type: 'password', value: params.tempPassword, temporary: true },
        ],
      }));
    } catch (error) {
      throw this.translateError(error, 'crear el usuario en Keycloak');
    }

    try {
      await this.assignRealmRole(id, params.role);
    } catch (error) {
      // El usuario ya quedo creado en Keycloak; si no se le pudo asignar
      // el rol, lo borramos para no dejarlo huerfano (sin rol y sin
      // registro local, porque UsuariosService.link todavia no llego a
      // guardar nada en Postgres en este punto).
      await this.deleteUser(id).catch(() => undefined);
      throw error;
    }
    return id;
  }

  async resetPassword(keycloakId: string, tempPassword: string): Promise<void> {
    await this.authenticate();
    try {
      await this.client.users.resetPassword({
        id: keycloakId,
        realm: this.realmName,
        credential: { type: 'password', value: tempPassword, temporary: true },
      });
    } catch (error) {
      throw this.translateError(error, 'restablecer la contraseña');
    }
  }

  async setEnabled(keycloakId: string, enabled: boolean): Promise<void> {
    await this.authenticate();
    try {
      await this.client.users.update(
        { id: keycloakId, realm: this.realmName },
        { enabled },
      );
    } catch (error) {
      throw this.translateError(error, 'actualizar el estado del usuario');
    }
  }

  async deleteUser(keycloakId: string): Promise<void> {
    await this.authenticate();
    try {
      await this.client.users.del({ id: keycloakId, realm: this.realmName });
    } catch (error) {
      throw this.translateError(error, 'eliminar el usuario en Keycloak');
    }
  }

  async assignRealmRole(keycloakId: string, role: Role): Promise<void> {
    await this.authenticate();
    try {
      const realmRole = await this.client.roles.findOneByName({
        realm: this.realmName,
        name: role,
      });
      if (!realmRole?.id || !realmRole.name) {
        throw new InternalServerErrorException(
          `El rol "${role}" no existe en el realm de Keycloak`,
        );
      }
      await this.client.users.addRealmRoleMappings({
        id: keycloakId,
        realm: this.realmName,
        roles: [{ id: realmRole.id, name: realmRole.name }],
      });
    } catch (error) {
      throw this.translateError(error, 'asignar el rol en Keycloak');
    }
  }

  async removeRealmRole(keycloakId: string, role: Role): Promise<void> {
    await this.authenticate();
    try {
      const realmRole = await this.client.roles.findOneByName({
        realm: this.realmName,
        name: role,
      });
      if (!realmRole?.id || !realmRole.name) return;
      await this.client.users.delRealmRoleMappings({
        id: keycloakId,
        realm: this.realmName,
        roles: [{ id: realmRole.id, name: realmRole.name }],
      });
    } catch (error) {
      throw this.translateError(error, 'quitar el rol en Keycloak');
    }
  }

  async updateRole(
    keycloakId: string,
    oldRole: Role,
    newRole: Role,
  ): Promise<void> {
    if (oldRole === newRole) return;
    await this.removeRealmRole(keycloakId, oldRole);
    await this.assignRealmRole(keycloakId, newRole);
  }

  private translateError(error: unknown, action: string): Error {
    if (error instanceof HttpException) {
      return error;
    }
    if (error instanceof NetworkError) {
      if (error.response.status === 409) {
        return new ConflictException(
          'Ya existe un usuario con ese nombre de usuario o correo en Keycloak',
        );
      }
      const data = error.responseData as
        | { errorMessage?: string; error_description?: string }
        | undefined;
      const detail = data?.errorMessage ?? data?.error_description;
      return new InternalServerErrorException(
        `No se pudo ${action} (Keycloak respondió ${error.response.status}${detail ? `: ${detail}` : ''})`,
      );
    }
    const message = error instanceof Error ? error.message : String(error);
    return new InternalServerErrorException(`No se pudo ${action}: ${message}`);
  }
}
