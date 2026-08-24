import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { OcrService } from '../documentos/ocr.service';
import { StorageService } from '../documentos/storage.service';
import { VoyageService } from './voyage.service';
import {
  FuenteJurisprudencia,
  Jurisprudencia,
} from './entities/jurisprudencia.entity';
import { CreateJurisprudenciaDto } from './dto/create-jurisprudencia.dto';
import { UpdateJurisprudenciaDto } from './dto/update-jurisprudencia.dto';

export interface JurisprudenciaConDistancia extends Jurisprudencia {
  distancia: number;
}

@Injectable()
export class JurisprudenciaService {
  private readonly logger = new Logger(JurisprudenciaService.name);

  constructor(
    @InjectRepository(Jurisprudencia)
    private readonly jurisprudenciaRepository: Repository<Jurisprudencia>,
    private readonly voyageService: VoyageService,
    private readonly ocrService: OcrService,
    private readonly storageService: StorageService,
  ) {}

  findAll(): Promise<Jurisprudencia[]> {
    return this.jurisprudenciaRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Jurisprudencia> {
    const jurisprudencia = await this.jurisprudenciaRepository.findOne({
      where: { id },
    });
    if (!jurisprudencia) {
      throw new NotFoundException('Jurisprudencia no encontrada');
    }
    return jurisprudencia;
  }

  async create(
    dto: CreateJurisprudenciaDto,
    file: Express.Multer.File | undefined,
    author: AuthenticatedUser,
  ): Promise<Jurisprudencia> {
    let textoCompleto = dto.textoCompleto;
    let storageKey: string | undefined;

    if (file) {
      storageKey = await this.storageService.upload(
        file.buffer,
        file.mimetype,
        'jurisprudencia',
      );
      if (!textoCompleto) {
        const extraido = await this.ocrService.extractText(
          file.buffer,
          file.mimetype,
        );
        textoCompleto = extraido ?? undefined;
      }
    }

    const jurisprudencia = this.jurisprudenciaRepository.create({
      ...dto,
      textoCompleto,
      storageKey,
      fuente: FuenteJurisprudencia.MANUAL,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    const guardada = await this.jurisprudenciaRepository.save(jurisprudencia);
    await this.actualizarEmbedding(guardada);
    return guardada;
  }

  async update(
    id: string,
    dto: UpdateJurisprudenciaDto,
  ): Promise<Jurisprudencia> {
    const jurisprudencia = await this.findOne(id);
    const cambioTexto = Boolean(dto.tema || dto.resumen || dto.textoCompleto);
    Object.assign(jurisprudencia, dto);
    const guardada = await this.jurisprudenciaRepository.save(jurisprudencia);
    if (cambioTexto) {
      await this.actualizarEmbedding(guardada);
    }
    return guardada;
  }

  async remove(id: string): Promise<void> {
    const jurisprudencia = await this.findOne(id);
    if (jurisprudencia.storageKey) {
      await this.storageService
        .delete(jurisprudencia.storageKey)
        .catch(() => undefined);
    }
    await this.jurisprudenciaRepository.remove(jurisprudencia);
  }

  async getDownloadUrl(id: string): Promise<string | null> {
    const jurisprudencia = await this.findOne(id);
    if (!jurisprudencia.storageKey) return null;
    return this.storageService.getDownloadUrl(jurisprudencia.storageKey);
  }

  async buscarSemantico(
    query: string,
    limit = 10,
  ): Promise<JurisprudenciaConDistancia[]> {
    const [embedding] = await this.voyageService.embed([query], 'query');
    const vectorLiteral = this.voyageService.toVectorLiteral(embedding);
    return this.jurisprudenciaRepository.query(
      `SELECT *, (embedding <=> $1) AS distancia
       FROM jurisprudencias
       WHERE embedding IS NOT NULL
       ORDER BY embedding <=> $1
       LIMIT $2`,
      [vectorLiteral, limit],
    );
  }

  private async actualizarEmbedding(
    jurisprudencia: Jurisprudencia,
  ): Promise<void> {
    const texto = [
      jurisprudencia.tema,
      jurisprudencia.resumen,
      jurisprudencia.textoCompleto,
    ]
      .filter(Boolean)
      .join('\n\n')
      .trim();
    if (!texto) return;

    try {
      const [embedding] = await this.voyageService.embed([texto], 'document');
      await this.jurisprudenciaRepository.query(
        `UPDATE jurisprudencias SET embedding = $1 WHERE id = $2`,
        [this.voyageService.toVectorLiteral(embedding), jurisprudencia.id],
      );
    } catch (error) {
      this.logger.error(
        `No se pudo generar el embedding para ${jurisprudencia.identificador}: ${error}`,
      );
    }
  }
}
