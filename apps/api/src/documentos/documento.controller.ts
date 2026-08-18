import {
  Controller,
  Delete,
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

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

@Controller('documentos')
@UseGuards(SessionAuthGuard, RolesGuard)
export class DocumentoController {
  constructor(private readonly documentosService: DocumentosService) {}

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.documentosService.findAllForUser(user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentosService.findOne(id, user);
  }

  @Post(':id/versiones')
  @Roles(Role.ADMIN, Role.ABOGADO)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE_BYTES },
    }),
  )
  addVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentosService.addVersion(id, file, user);
  }

  @Get(':id/versiones/:versionId/descargar')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  async getDownloadUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const url = await this.documentosService.getDownloadUrl(
      id,
      versionId,
      user,
    );
    return { url };
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.documentosService.remove(id, user);
  }
}
