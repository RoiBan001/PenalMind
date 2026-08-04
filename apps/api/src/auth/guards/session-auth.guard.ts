import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { OidcService } from '../oidc.service';
import { SessionStoreService } from '../session-store.service';
import type { AuthenticatedUser } from '../session.types';

const REFRESH_THRESHOLD_MS = 30 * 1000;

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly sessionStore: SessionStoreService,
    private readonly oidcService: OidcService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const cookieName = this.configService.getOrThrow<string>(
      'SESSION_COOKIE_NAME',
    );

    const sessionId = request.signedCookies?.[cookieName] as
      | string
      | undefined;
    if (!sessionId) {
      throw new UnauthorizedException('No autenticado');
    }

    let session = this.sessionStore.get(sessionId);
    if (!session) {
      response.clearCookie(cookieName);
      throw new UnauthorizedException('Sesion invalida o expirada');
    }

    if (session.expiresAt - Date.now() < REFRESH_THRESHOLD_MS) {
      if (!session.refreshToken) {
        this.sessionStore.delete(sessionId);
        response.clearCookie(cookieName);
        throw new UnauthorizedException('Sesion expirada');
      }

      try {
        const tokens = await this.oidcService.refresh(session.refreshToken);
        const expiresAt = Date.now() + (tokens.expiresIn() ?? 300) * 1000;
        this.sessionStore.update(sessionId, {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token ?? session.refreshToken,
          idToken: tokens.id_token ?? session.idToken,
          expiresAt,
        });
        session = this.sessionStore.get(sessionId)!;
      } catch {
        this.sessionStore.delete(sessionId);
        response.clearCookie(cookieName);
        throw new UnauthorizedException(
          'No se pudo renovar la sesion, vuelve a iniciar sesion',
        );
      }
    }

    const user: AuthenticatedUser = {
      sub: session.sub,
      username: session.username,
      name: session.name,
      email: session.email,
      roles: session.roles,
    };
    request.user = user;
    request.sessionId = sessionId;
    return true;
  }
}
