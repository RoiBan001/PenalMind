import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Expediente } from '../../expedientes/entities/expediente.entity';

export enum TipoReporte {
  SEGUIMIENTO = 'SEGUIMIENTO',
  PERICIAL = 'PERICIAL',
  AUDIENCIA = 'AUDIENCIA',
  GENERAL = 'GENERAL',
}

export enum EstadoReporte {
  BORRADOR = 'BORRADOR',
  FINALIZADO = 'FINALIZADO',
}

@Entity('reportes')
export class Reporte {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Expediente, (expediente) => expediente.reportes, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'expediente_id' })
  expediente: Expediente;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column({ length: 200 })
  titulo: string;

  @Column({ type: 'enum', enum: TipoReporte, default: TipoReporte.GENERAL })
  tipo: TipoReporte;

  @Column({ type: 'text' })
  contenido: string;

  @Column({
    type: 'enum',
    enum: EstadoReporte,
    default: EstadoReporte.BORRADOR,
  })
  estado: EstadoReporte;

  @Column({ length: 255 })
  creadoPorSub: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
