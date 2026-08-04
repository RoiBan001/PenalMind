import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as client from 'openid-client';

@Injectable()
export class OidcService implements OnModuleInit {
  private config!: client.Configuration;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    // TODO: quitar allowInsecureRequests (o condicionarlo a NODE_ENV !== 'production')
    // cuando Keycloak este servido por HTTPS.
    this.config = await client.discovery(
      new URL(this.configService.getOrThrow<string>('KEYCLOAK_ISSUER')),
      this.configService.getOrThrow<string>('KEYCLOAK_CLIENT_ID'),
      this.configService.getOrThrow<string>('KEYCLOAK_CLIENT_SECRET'),
      undefined,
      { execute: [client.allowInsecureRequests] },
    );
  }

  buildAuthorizationUrl(parameters: Record<string, string>): URL {
    return client.buildAuthorizationUrl(this.config, parameters);
  }

  async exchangeCode(
    currentUrl: URL,
    checks: client.AuthorizationCodeGrantChecks,
  ) {
    return client.authorizationCodeGrant(this.config, currentUrl, checks);
  }

  async refresh(refreshToken: string) {
    return client.refreshTokenGrant(this.config, refreshToken);
  }

  buildEndSessionUrl(parameters: Record<string, string>): URL {
    return client.buildEndSessionUrl(this.config, parameters);
  }

  randomPKCECodeVerifier(): string {
    return client.randomPKCECodeVerifier();
  }

  calculatePKCECodeChallenge(verifier: string): Promise<string> {
    return client.calculatePKCECodeChallenge(verifier);
  }

  randomState(): string {
    return client.randomState();
  }

  randomNonce(): string {
    return client.randomNonce();
  }
}
