import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '../auth/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SetEnabledDto } from './dto/set-enabled.dto';

@Controller('usuarios')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.findOne(id);
  }

  @Post('link/:personaId')
  link(
    @Param('personaId', ParseUUIDPipe) personaId: string,
    @Body() dto: CreateUsuarioDto,
  ) {
    return this.usuariosService.link(personaId, dto);
  }

  @Patch(':id/reset-password')
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.usuariosService.resetPassword(id, dto);
  }

  @Patch(':id/enabled')
  setEnabled(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetEnabledDto,
  ) {
    return this.usuariosService.setEnabled(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usuariosService.remove(id);
  }
}
