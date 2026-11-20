import {
  BadRequestException,
  Controller,
  Get,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { OidcService } from './oidc.service';
import { SessionStoreService } from './session-store.service';
import { SessionAuthGuard } from './guards/session-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { AuthenticatedUser, SessionRecord } from './session.types';

const OIDC_TXN_COOKIE = 'pm_oidc_txn';
const OIDC_TXN_MAX_AGE_MS = 5 * 60 * 1000;

interface OidcTransaction {
  verifier: string;
  state: string;
  nonce: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly oidcService: OidcService,
    private readonly sessionStore: SessionStoreService,
    private readonly configService: ConfigService,
  ) {}

  @Get('login')
  async login(@Res() res: Response): Promise<void> {
    const verifier = this.oidcService.randomPKCECodeVerifier();
    const challenge =
      await this.oidcService.calculatePKCECodeChallenge(verifier);
    const state = this.oidcService.randomState();
    const nonce = this.oidcService.randomNonce();

    const transaction: OidcTransaction = { verifier, state, nonce };
    res.cookie(OIDC_TXN_COOKIE, JSON.stringify(transaction), {
      httpOnly: true,
      signed: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: OIDC_TXN_MAX_AGE_MS,
      path: '/',
    });

    const url = this.oidcService.buildAuthorizationUrl({
      redirect_uri: this.configService.getOrThrow<string>(
        'KEYCLOAK_REDIRECT_URI',
      ),
      scope: 'openid profile email',
      code_challenge: challenge,
      code_challenge_method: 'S256',
      state,
      nonce,
    });

    res.redirect(url.href);
  }

  @Get('callback')
  async callback(@Req() req: Request, @Res() res: Response): Promise<void> {
    const raw = req.signedCookies?.[OIDC_TXN_COOKIE] as string | undefined;
    res.clearCookie(OIDC_TXN_COOKIE);

    if (!raw) {
      throw new BadRequestException(
        'Flujo de login invalido o expirado, intenta de nuevo',
      );
    }

    let transaction: OidcTransaction;
    try {
      transaction = JSON.parse(raw) as OidcTransaction;
    } catch {
      throw new BadRequestException('Flujo de login invalido');
    }

    const currentUrl = new URL(
      req.originalUrl,
      this.configService.getOrThrow<string>('KEYCLOAK_REDIRECT_URI'),
    );

    const tokens = await this.oidcService.exchangeCode(currentUrl, {
      pkceCodeVerifier: transaction.verifier,
      expectedState: transaction.state,
      expectedNonce: transaction.nonce,
    });

    const claims = tokens.claims();
    if (!claims) {
      throw new BadRequestException('Keycloak no devolvio un ID token');
    }

    const roles = (claims.realm_access as { roles?: string[] } | undefined)
      ?.roles ?? [];
    const expiresAt = Date.now() + (tokens.expiresIn() ?? 300) * 1000;

    const record: SessionRecord = {
      sub: claims.sub,
      username: (claims.preferred_username as string) ?? claims.sub,
      name: claims.name as string | undefined,
      email: claims.email as string | undefined,
      roles,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      idToken: tokens.id_token ?? '',
      expiresAt,
      createdAt: Date.now(),
    };

    const sessionId = this.sessionStore.create(record);
    res.cookie(
      this.configService.getOrThrow<string>('SESSION_COOKIE_NAME'),
      sessionId,
      {
        httpOnly: true,
        signed: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      },
    );

    res.redirect(this.configService.getOrThrow<string>('FRONTEND_URL'));
  }

  @Get('logout')
  logout(@Req() req: Request, @Res() res: Response): void {
    const cookieName =
      this.configService.getOrThrow<string>('SESSION_COOKIE_NAME');
    const sessionId = req.signedCookies?.[cookieName] as string | undefined;
    const session = sessionId ? this.sessionStore.get(sessionId) : undefined;

    if (sessionId) {
      this.sessionStore.delete(sessionId);
    }
    res.clearCookie(cookieName);

    const endSessionParams: Record<string, string> = {
      post_logout_redirect_uri:
        this.configService.getOrThrow<string>('FRONTEND_URL'),
    };
    if (session?.idToken) {
      endSessionParams.id_token_hint = session.idToken;
    }

    const url = this.oidcService.buildEndSessionUrl(endSessionParams);
    res.redirect(url.href);
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }
}
