import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Expediente } from '../../expedientes/entities/expediente.entity';
import { DocumentoVersion } from './documento-version.entity';

@Entity('documentos')
export class Documento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Expediente, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'expediente_id' })
  expediente: Expediente;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column({ length: 200 })
  nombre: string;

  @Column({ length: 100, nullable: true })
  categoria?: string;

  @Column({ length: 255 })
  creadoPorSub: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @OneToMany(() => DocumentoVersion, (version) => version.documento)
  versiones: DocumentoVersion[];

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;
}
