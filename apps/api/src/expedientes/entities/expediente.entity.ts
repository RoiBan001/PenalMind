import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity';
import { Persona } from '../../personas/entities/persona.entity';
import { Reporte } from '../../reportes/entities/reporte.entity';
import { Actuacion } from './actuacion.entity';

// Etapas del sistema penal acusatorio colombiano (Ley 906 de 2004), mas las
// salidas tempranas mas comunes. A validar/ajustar con criterio juridico.
export enum EtapaProcesal {
  INDAGACION = 'INDAGACION',
  IMPUTACION = 'IMPUTACION',
  INVESTIGACION = 'INVESTIGACION',
  ACUSACION = 'ACUSACION',
  AUDIENCIA_PREPARATORIA = 'AUDIENCIA_PREPARATORIA',
  JUICIO_ORAL = 'JUICIO_ORAL',
  SENTENCIA = 'SENTENCIA',
  APELACION = 'APELACION',
  CASACION = 'CASACION',
  EJECUCION_PENAS = 'EJECUCION_PENAS',
  PRECLUSION = 'PRECLUSION',
  PRINCIPIO_OPORTUNIDAD = 'PRINCIPIO_OPORTUNIDAD',
  PREACUERDO = 'PREACUERDO',
  ARCHIVO_FISCALIA = 'ARCHIVO_FISCALIA',
}

export enum EstadoExpediente {
  ACTIVO = 'ACTIVO',
  SUSPENDIDO = 'SUSPENDIDO',
  CERRADO = 'CERRADO',
  ARCHIVADO = 'ARCHIVADO',
}

@Entity('expedientes')
export class Expediente {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Cliente, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @Column({ name: 'cliente_id' })
  clienteId: string;

  @Column({ length: 100, nullable: true })
  numeroRadicado?: string;

  @Column({ length: 255, nullable: true })
  delito?: string;

  @Column({
    type: 'enum',
    enum: EtapaProcesal,
    default: EtapaProcesal.INDAGACION,
  })
  etapaProcesal: EtapaProcesal;

  @Column({
    type: 'enum',
    enum: EstadoExpediente,
    default: EstadoExpediente.ACTIVO,
  })
  estado: EstadoExpediente;

  // Nullable: un expediente heredado o creado por admin puede no tener
  // responsable asignado todavia. El DTO de creacion si lo exige.
  @ManyToOne(() => Persona, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'abogado_responsable_id' })
  abogadoResponsable?: Persona;

  @Column({ name: 'abogado_responsable_id', nullable: true })
  abogadoResponsableId?: string;

  // Personas (abogados o asistentes) con los que el responsable comparte
  // acceso de lectura/edicion a este expediente puntual.
  @ManyToMany(() => Persona)
  @JoinTable({
    name: 'expediente_compartidos',
    joinColumn: { name: 'expediente_id' },
    inverseJoinColumn: { name: 'persona_id' },
  })
  compartidos: Persona[];

  @Column({ type: 'date', nullable: true })
  fechaApertura?: string;

  @Column({ type: 'text', nullable: true })
  resumen?: string;

  @Column({ length: 255 })
  creadoPorSub: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @OneToMany(() => Actuacion, (actuacion) => actuacion.expediente)
  actuaciones: Actuacion[];

  @OneToMany(() => Reporte, (reporte) => reporte.expediente)
  reportes: Reporte[];

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
