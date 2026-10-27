import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { OcrService } from '../documentos/ocr.service';
import { StorageService } from '../documentos/storage.service';
import { ClaudeService } from './claude.service';
import {
  FuenteJurisprudencia,
  Jurisprudencia,
} from './entities/jurisprudencia.entity';
import { JurisprudenciaCambio } from './entities/jurisprudencia-cambio.entity';
import { CreateJurisprudenciaDto } from './dto/create-jurisprudencia.dto';
import { UpdateJurisprudenciaDto } from './dto/update-jurisprudencia.dto';

// "distancia" = 1 - relevancia (0 = totalmente relevante). Se conserva el
// nombre de cuando la busqueda era por embeddings para no romper el frontend
// ni las fuentes ya guardadas en mensajes de chat anteriores.
export interface JurisprudenciaConDistancia extends Jurisprudencia {
  distancia: number;
}

// Cuantos resultados de la busqueda de texto se le pasan a Claude para que
// elija: suficientes para no perder precedentes relevantes, pocos para que
// la seleccion siga costando fracciones de centavo.
const CANDIDATOS_PARA_SELECCION = 30;

@Injectable()
export class JurisprudenciaService {
  private readonly logger = new Logger(JurisprudenciaService.name);

  constructor(
    @InjectRepository(Jurisprudencia)
    private readonly jurisprudenciaRepository: Repository<Jurisprudencia>,
    @InjectRepository(JurisprudenciaCambio)
    private readonly cambiosRepository: Repository<JurisprudenciaCambio>,
    private readonly claudeService: ClaudeService,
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
    return this.jurisprudenciaRepository.save(jurisprudencia);
  }

  async update(
    id: string,
    dto: UpdateJurisprudenciaDto,
  ): Promise<Jurisprudencia> {
    const jurisprudencia = await this.findOne(id);
    Object.assign(jurisprudencia, dto);
    return this.jurisprudenciaRepository.save(jurisprudencia);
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

  async obtenerHistorial(id: string): Promise<JurisprudenciaCambio[]> {
    await this.findOne(id);
    return this.cambiosRepository.find({
      where: { jurisprudenciaId: id },
      order: { detectadoEn: 'DESC' },
    });
  }

  // Busqueda en tres pasos, toda con Claude + Postgres (sin embeddings):
  // 1) Claude traduce la consulta a terminos juridicos, 2) la busqueda de
  // texto completo en español de Postgres trae candidatos, 3) Claude elige
  // los realmente relevantes. Si Claude falla en el paso 1 o 3, se degrada a
  // solo texto completo en vez de fallar la consulta entera.
  async buscarSemantico(
    query: string,
    limit = 10,
  ): Promise<JurisprudenciaConDistancia[]> {
    let terminos: string[] = [];
    try {
      terminos = await this.claudeService.expandirConsulta(query);
    } catch (error) {
      this.logger.warn(`No se pudo expandir la consulta con Claude: ${error}`);
    }

    const candidatos = await this.buscarPorTexto(
      [query, ...terminos],
      CANDIDATOS_PARA_SELECCION,
    );
    if (candidatos.length === 0) return [];

    try {
      const seleccion = await this.claudeService.seleccionarRelevantes(
        query,
        candidatos,
        limit,
      );
      return seleccion.map(({ indice, relevancia }) => ({
        ...candidatos[indice],
        distancia: 1 - relevancia / 100,
      }));
    } catch (error) {
      this.logger.warn(`No se pudo seleccionar con Claude: ${error}`);
      return candidatos.slice(0, limit).map((c) => ({ ...c, distancia: 1 }));
    }
  }

  // Cada termino se convierte con websearch_to_tsquery (seguro ante
  // cualquier texto de entrada) y se combinan con OR: basta con que una
  // jurisprudencia coincida con uno de los terminos para ser candidata, y
  // ts_rank_cd ordena primero las que coinciden con mas.
  private async buscarPorTexto(
    terminos: string[],
    limite: number,
  ): Promise<Jurisprudencia[]> {
    const consulta = terminos
      .map((_, i) => `websearch_to_tsquery('spanish', $${i + 1})`)
      .join(' || ');
    const filas: { id: string }[] = await this.jurisprudenciaRepository.query(
      `SELECT j.id
       FROM jurisprudencias j, (SELECT ${consulta} AS q) c
       WHERE j.busqueda @@ c.q
       ORDER BY ts_rank_cd(j.busqueda, c.q) DESC
       LIMIT $${terminos.length + 1}`,
      [...terminos, limite],
    );
    if (filas.length === 0) return [];

    const porId = new Map(
      (
        await this.jurisprudenciaRepository.findBy({
          id: In(filas.map((f) => f.id)),
        })
      ).map((j) => [j.id, j]),
    );
    return filas
      .map((f) => porId.get(f.id))
      .filter((j): j is Jurisprudencia => Boolean(j));
  }
}
