import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '../auth/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from './expedientes.service';
import { CreateExpedienteDto } from './dto/create-expediente.dto';
import { UpdateExpedienteDto } from './dto/update-expediente.dto';

@Controller('expedientes')
@UseGuards(SessionAuthGuard, RolesGuard)
export class ExpedientesController {
  constructor(private readonly expedientesService: ExpedientesService) {}

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO)
  create(
    @Body() dto: CreateExpedienteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expedientesService.create(dto, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('clienteId') clienteId?: string,
  ) {
    return this.expedientesService.findAllForUser(user, clienteId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expedientesService.findOneForUser(id, user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.ABOGADO)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExpedienteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expedientesService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.expedientesService.remove(id);
  }
}
