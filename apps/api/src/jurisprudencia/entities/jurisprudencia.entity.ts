import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TipoJurisprudencia {
  SENTENCIA_CASACION_PENAL = 'SENTENCIA_CASACION_PENAL',
  SENTENCIA_CONSTITUCIONAL = 'SENTENCIA_CONSTITUCIONAL',
  SENTENCIA_TRIBUNAL = 'SENTENCIA_TRIBUNAL',
  LEY = 'LEY',
  DECRETO = 'DECRETO',
  OTRO = 'OTRO',
}

export enum FuenteJurisprudencia {
  MANUAL = 'MANUAL',
  DATOS_GOV_CO = 'DATOS_GOV_CO',
  CORTE_SUPREMA_BOLETIN = 'CORTE_SUPREMA_BOLETIN',
}

// La columna "busqueda" (tsvector generado por Postgres para la busqueda de
// texto completo) NO se declara aqui como @Column: Postgres la calcula sola
// y solo se usa por SQL crudo en JurisprudenciaService.buscarPorTexto. Asi
// tampoco viaja en las respuestas del API. Ver la migracion
// ReemplazarEmbeddingsPorBusquedaTexto.
@Entity('jurisprudencias')
export class Jurisprudencia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: TipoJurisprudencia })
  tipo: TipoJurisprudencia;

  @Column({ length: 255, nullable: true })
  corporacion?: string;

  @Column({ length: 150 })
  identificador: string;

  @Column({ type: 'date', nullable: true })
  fecha?: string;

  @Column({ length: 255, nullable: true })
  magistradoPonente?: string;

  @Column({ length: 255, nullable: true })
  tema?: string;

  // Solo aplica a LEY/DECRETO (fuente SUIN Juriscol): "Vigente"/"No vigente" tal
  // como lo reporta el dataset. Se guarda para poder detectar cambios en
  // corridas posteriores del job de sincronizacion (ver IngestaDatosGovService).
  @Column({ length: 50, nullable: true })
  vigencia?: string;

  @Column({ type: 'text', nullable: true })
  resumen?: string;

  @Column({ type: 'text', nullable: true })
  textoCompleto?: string;

  @Column({ length: 500, nullable: true })
  fuenteUrl?: string;

  // Clave del PDF original en MinIO, si se cargo un archivo (opcional).
  @Column({ length: 500, nullable: true })
  storageKey?: string;

  @Column({
    type: 'enum',
    enum: FuenteJurisprudencia,
    default: FuenteJurisprudencia.MANUAL,
  })
  fuente: FuenteJurisprudencia;

  @Column({ length: 255, nullable: true })
  creadoPorSub?: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
