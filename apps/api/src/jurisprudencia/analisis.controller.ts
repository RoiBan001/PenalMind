import {
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '../auth/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/session.types';
import { AnalisisService } from './analisis.service';

@Controller('expedientes/:expedienteId/analizar')
@UseGuards(SessionAuthGuard, RolesGuard)
export class AnalisisController {
  constructor(private readonly analisisService: AnalisisService) {}

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO)
  analizar(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.analisisService.analizarExpediente(expedienteId, user);
  }
}
