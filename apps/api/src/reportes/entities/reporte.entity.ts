import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity';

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

  @ManyToOne(() => Cliente, (cliente) => cliente.reportes, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @Column({ name: 'cliente_id' })
  clienteId: string;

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
