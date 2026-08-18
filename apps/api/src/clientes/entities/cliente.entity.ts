import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Expediente } from '../../expedientes/entities/expediente.entity';

export enum TipoDocumento {
  CC = 'CC',
  CE = 'CE',
  TI = 'TI',
  PPT = 'PPT',
  NIT = 'NIT',
}

export enum EstadoCliente {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: TipoDocumento, default: TipoDocumento.CC })
  tipoDocumento: TipoDocumento;

  @Index({ unique: true })
  @Column({ length: 30 })
  numeroDocumento: string;

  @Column({ length: 120 })
  nombres: string;

  @Column({ length: 120 })
  apellidos: string;

  @Column({ length: 150, nullable: true })
  email?: string;

  @Column({ length: 30, nullable: true })
  telefono?: string;

  @Column({ length: 255, nullable: true })
  direccion?: string;

  @Column({ length: 100, nullable: true })
  ciudad?: string;

  @Column({ type: 'date', nullable: true })
  fechaNacimiento?: string;

  @Column({ type: 'text', nullable: true })
  notas?: string;

  @Column({ type: 'enum', enum: EstadoCliente, default: EstadoCliente.ACTIVO })
  estado: EstadoCliente;

  @Column({ length: 255 })
  creadoPorSub: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @OneToMany(() => Expediente, (expediente) => expediente.cliente)
  expedientes: Expediente[];

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
