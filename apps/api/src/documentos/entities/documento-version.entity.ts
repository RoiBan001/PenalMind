import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Documento } from './documento.entity';

export enum EstadoOcr {
  PENDIENTE = 'PENDIENTE',
  PROCESANDO = 'PROCESANDO',
  COMPLETADO = 'COMPLETADO',
  SIN_TEXTO = 'SIN_TEXTO',
  FALLIDO = 'FALLIDO',
}

@Entity('documento_versiones')
export class DocumentoVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Documento, (documento) => documento.versiones, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'documento_id' })
  documento: Documento;

  @Column({ name: 'documento_id' })
  documentoId: string;

  @Column()
  version: number;

  @Column({ length: 500 })
  storageKey: string;

  @Column({ length: 255 })
  nombreOriginal: string;

  @Column({ length: 150 })
  mimeType: string;

  @Column()
  tamanoBytes: number;

  @Column({ type: 'text', nullable: true })
  textoExtraido?: string;

  @Column({ type: 'enum', enum: EstadoOcr, default: EstadoOcr.PENDIENTE })
  estadoOcr: EstadoOcr;

  @Column({ length: 255 })
  subidoPorSub: string;

  @Column({ length: 150, nullable: true })
  subidoPorNombre?: string;

  @CreateDateColumn({ name: 'subido_en' })
  createdAt: Date;
}
