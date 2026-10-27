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
import { ChatService } from './chat.service';
import { EnviarMensajeDto } from './dto/enviar-mensaje.dto';

@Controller('expedientes/:expedienteId/chat')
@UseGuards(SessionAuthGuard, RolesGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  historial(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chatService.obtenerHistorial(expedienteId, user);
  }

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  enviarMensaje(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @Body() dto: EnviarMensajeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chatService.enviarMensaje(expedienteId, dto.mensaje, user);
  }
}
