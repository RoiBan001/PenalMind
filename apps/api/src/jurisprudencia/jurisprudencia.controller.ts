import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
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
import { JurisprudenciaService } from './jurisprudencia.service';
import { IngestaDatosGovService } from './ingesta-datosgov.service';
import { IngestaCasacionPenalService } from './ingesta-casacion-penal.service';
import { CreateJurisprudenciaDto } from './dto/create-jurisprudencia.dto';
import { UpdateJurisprudenciaDto } from './dto/update-jurisprudencia.dto';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

@Controller('jurisprudencia')
@UseGuards(SessionAuthGuard, RolesGuard)
export class JurisprudenciaController {
  constructor(
    private readonly jurisprudenciaService: JurisprudenciaService,
    private readonly ingestaService: IngestaDatosGovService,
    private readonly ingestaCasacionPenalService: IngestaCasacionPenalService,
  ) {}

  @Get()
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findAll() {
    return this.jurisprudenciaService.findAll();
  }

  @Get('buscar')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  buscar(@Query('q') q?: string) {
    if (!q?.trim()) {
      throw new BadRequestException('Falta el parámetro de búsqueda "q"');
    }
    return this.jurisprudenciaService.buscarSemantico(q);
  }

  @Post('sincronizar')
  @Roles(Role.ADMIN)
  async sincronizar() {
    const datosGov = await this.ingestaService.sincronizarTodo();
    const casacionPenal = await this.ingestaCasacionPenalService.sincronizar();
    return { ...datosGov, casacionPenal };
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.jurisprudenciaService.findOne(id);
  }

  @Get(':id/historial')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  obtenerHistorial(@Param('id', ParseUUIDPipe) id: string) {
    return this.jurisprudenciaService.obtenerHistorial(id);
  }

  @Get(':id/descargar')
  @Roles(Role.ADMIN, Role.ABOGADO, Role.ASISTENTE)
  async getDownloadUrl(@Param('id', ParseUUIDPipe) id: string) {
    const url = await this.jurisprudenciaService.getDownloadUrl(id);
    if (!url) {
      throw new NotFoundException(
        'Esta jurisprudencia no tiene un archivo adjunto',
      );
    }
    return { url };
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
    @Body() dto: CreateJurisprudenciaDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.jurisprudenciaService.create(dto, file, user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.ABOGADO)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateJurisprudenciaDto,
  ) {
    return this.jurisprudenciaService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.jurisprudenciaService.remove(id);
  }
}
