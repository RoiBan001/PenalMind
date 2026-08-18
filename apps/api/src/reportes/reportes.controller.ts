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
import { ReportesService } from './reportes.service';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { UpdateReporteDto } from './dto/update-reporte.dto';

@Controller('reportes')
@UseGuards(SessionAuthGuard, RolesGuard)
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO)
  create(
    @Body() dto: CreateReporteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reportesService.create(dto, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('expedienteId') expedienteId?: string,
  ) {
    return this.reportesService.findAll(user, expedienteId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reportesService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.ABOGADO)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateReporteDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reportesService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reportesService.remove(id, user);
  }
}
