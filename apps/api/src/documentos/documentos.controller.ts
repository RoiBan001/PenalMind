import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Role } from '../auth/role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/session.types';
import { DocumentosService } from './documentos.service';
import { CreateDocumentoDto } from './dto/create-documento.dto';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

@Controller('expedientes/:expedienteId/documentos')
@UseGuards(SessionAuthGuard, RolesGuard)
export class DocumentosController {
  constructor(private readonly documentosService: DocumentosService) {}

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentosService.findAll(expedienteId, user);
  }

  @Post()
  @Roles(Role.ADMIN, Role.ABOGADO)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE_BYTES },
    }),
  )
  create(
    @Param('expedienteId', ParseUUIDPipe) expedienteId: string,
    @Body() dto: CreateDocumentoDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentosService.create(expedienteId, dto, file, user);
  }
}
