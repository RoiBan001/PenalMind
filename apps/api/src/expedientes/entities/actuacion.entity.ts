import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Expediente } from './expediente.entity';

export enum TipoActuacion {
  AUDIENCIA = 'AUDIENCIA',
  MEMORIAL = 'MEMORIAL',
  NOTIFICACION = 'NOTIFICACION',
  DECISION = 'DECISION',
  CAMBIO_ETAPA = 'CAMBIO_ETAPA',
  OTRO = 'OTRO',
}

// Bitacora del expediente: son entradas de historial, no se editan una vez
// creadas (por eso no tiene updatedAt), solo se agregan nuevas.
@Entity('actuaciones')
export class Actuacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Expediente, (expediente) => expediente.actuaciones, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'expediente_id' })
  expediente: Expediente;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ type: 'enum', enum: TipoActuacion, default: TipoActuacion.OTRO })
  tipo: TipoActuacion;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ length: 255 })
  creadoPorSub: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;
}
