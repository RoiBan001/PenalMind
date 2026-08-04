import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { OidcService } from './oidc.service';
import { SessionStoreService } from './session-store.service';
import { SessionAuthGuard } from './guards/session-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  controllers: [AuthController],
  providers: [OidcService, SessionStoreService, SessionAuthGuard, RolesGuard],
  exports: [SessionAuthGuard, RolesGuard, SessionStoreService, OidcService],
})
export class AuthModule {}
