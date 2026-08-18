import {
  Body,
  Controller,
  Get,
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
import { ActuacionesService } from './actuaciones.service';
import { CreateActuacionDto } from './dto/create-actuacion.dto';

@Controller('expedientes/:expedienteId/actuaciones')
@UseGuards(SessionAuthGuard, RolesGuard)
export class ActuacionesController {
  constructor(private readonly actuacionesService: ActuacionesService) {}

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.actuacionesService.findAll(expedienteId, user);
  }

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO)
  create(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @Body() dto: CreateActuacionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.actuacionesService.create(expedienteId, dto, user);
  }
}
