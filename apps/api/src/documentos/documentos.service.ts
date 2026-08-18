import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from '../expedientes/expedientes.service';
import { StorageService } from './storage.service';
import { OcrService } from './ocr.service';
import { Documento } from './entities/documento.entity';
import { DocumentoVersion, EstadoOcr } from './entities/documento-version.entity';
import { CreateDocumentoDto } from './dto/create-documento.dto';

const MIME_TYPES_PERMITIDOS = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

@Injectable()
export class DocumentosService {
  constructor(
    @InjectRepository(Documento)
    private readonly documentosRepository: Repository<Documento>,
    @InjectRepository(DocumentoVersion)
    private readonly versionesRepository: Repository<DocumentoVersion>,
    private readonly expedientesService: ExpedientesService,
    private readonly storageService: StorageService,
    private readonly ocrService: OcrService,
  ) {}

  async findAll(
    expedienteId: string,
    user: AuthenticatedUser,
  ): Promise<Documento[]> {
    await this.expedientesService.assertCanView(expedienteId, user);
    return this.documentosRepository.find({
      where: { expedienteId },
      relations: { versiones: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForUser(user: AuthenticatedUser): Promise<Documento[]> {
    const accesibles = await this.expedientesService.getAccessibleExpedienteIds(
      user,
    );
    if (accesibles !== 'all' && accesibles.length === 0) return [];

    return this.documentosRepository.find({
      where: accesibles === 'all' ? {} : { expedienteId: In(accesibles) },
      relations: { versiones: true, expediente: { cliente: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user: AuthenticatedUser): Promise<Documento> {
    const documento = await this.documentosRepository.findOne({
      where: { id },
      relations: { versiones: true },
    });
    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }
    await this.expedientesService.assertCanView(documento.expedienteId, user);
    return documento;
  }

  async create(
    expedienteId: string,
    dto: CreateDocumentoDto,
    file: Express.Multer.File | undefined,
    author: AuthenticatedUser,
  ): Promise<Documento> {
    await this.expedientesService.assertCanContribute(expedienteId, author);
    this.assertArchivoValido(file);

    const storageKey = await this.storageService.upload(
      file.buffer,
      file.mimetype,
      `expedientes/${expedienteId}`,
    );

    const documento = await this.documentosRepository.save(
      this.documentosRepository.create({
        expedienteId,
        nombre: dto.nombre,
        categoria: dto.categoria,
        creadoPorSub: author.sub,
        creadoPorNombre: author.name ?? author.username,
      }),
    );

    const version = await this.versionesRepository.save(
      this.versionesRepository.create({
        documentoId: documento.id,
        version: 1,
        storageKey,
        nombreOriginal: file.originalname,
        mimeType: file.mimetype,
        tamanoBytes: file.size,
        subidoPorSub: author.sub,
        subidoPorNombre: author.name ?? author.username,
      }),
    );

    this.procesarOcr(version.id, file.buffer, file.mimetype);

    return this.findOne(documento.id, author);
  }

  async addVersion(
    documentoId: string,
    file: Express.Multer.File | undefined,
    author: AuthenticatedUser,
  ): Promise<DocumentoVersion> {
    const documento = await this.findOne(documentoId, author);
    await this.expedientesService.assertCanContribute(
      documento.expedienteId,
      author,
    );
    this.assertArchivoValido(file);

    const siguienteVersion =
      documento.versiones.reduce((max, v) => Math.max(max, v.version), 0) + 1;

    const storageKey = await this.storageService.upload(
      file.buffer,
      file.mimetype,
      `expedientes/${documento.expedienteId}`,
    );

    const version = await this.versionesRepository.save(
      this.versionesRepository.create({
        documentoId,
        version: siguienteVersion,
        storageKey,
        nombreOriginal: file.originalname,
        mimeType: file.mimetype,
        tamanoBytes: file.size,
        subidoPorSub: author.sub,
        subidoPorNombre: author.name ?? author.username,
      }),
    );

    this.procesarOcr(version.id, file.buffer, file.mimetype);

    return version;
  }

  async getDownloadUrl(
    documentoId: string,
    versionId: string,
    user: AuthenticatedUser,
  ): Promise<string> {
    const documento = await this.findOne(documentoId, user);
    const version = documento.versiones.find((v) => v.id === versionId);
    if (!version) {
      throw new NotFoundException('Versión no encontrada');
    }
    return this.storageService.getDownloadUrl(version.storageKey);
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const documento = await this.findOne(id, user);
    for (const version of documento.versiones) {
      await this.storageService.delete(version.storageKey).catch(() => undefined);
    }
    await this.documentosRepository.remove(documento);
  }

  private assertArchivoValido(
    file: Express.Multer.File | undefined,
  ): asserts file is Express.Multer.File {
    if (!file) {
      throw new BadRequestException('Debes adjuntar un archivo');
    }
    if (!MIME_TYPES_PERMITIDOS.includes(file.mimetype)) {
      throw new BadRequestException(
        'Tipo de archivo no permitido. Solo PDF, Word e imágenes (jpg, png, webp).',
      );
    }
  }

  // Fire-and-forget: no bloquea la respuesta de subida. Si el proceso se
  // reinicia a mitad de camino, la version queda en PROCESANDO/PENDIENTE
  // (limitacion aceptada para esta primera version, sin cola persistente).
  private procesarOcr(versionId: string, buffer: Buffer, mimeType: string): void {
    this.versionesRepository
      .update(versionId, { estadoOcr: EstadoOcr.PROCESANDO })
      .then(async () => {
        try {
          const texto = await this.ocrService.extractText(buffer, mimeType);
          await this.versionesRepository.update(versionId, {
            textoExtraido: texto ?? undefined,
            estadoOcr: texto ? EstadoOcr.COMPLETADO : EstadoOcr.SIN_TEXTO,
          });
        } catch {
          await this.versionesRepository.update(versionId, {
            estadoOcr: EstadoOcr.FALLIDO,
          });
        }
      })
      .catch(() => undefined);
  }
}
