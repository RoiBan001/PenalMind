import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Jurisprudencia } from './jurisprudencia.entity';

// Historial de cambios detectados automaticamente sobre una Jurisprudencia
// (ver IngestaDatosGovService/IngestaCasacionPenalService): cambios de
// vigencia de una ley, o enriquecimiento de texto/resumen de una sentencia.
// Las inserciones nuevas no generan entrada aqui, solo actualizaciones sobre
// registros ya existentes.
@Entity('jurisprudencia_cambios')
export class JurisprudenciaCambio {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Jurisprudencia, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'jurisprudencia_id' })
  jurisprudencia: Jurisprudencia;

  @Column({ name: 'jurisprudencia_id' })
  jurisprudenciaId: string;

  @Column({ type: 'text' })
  descripcion: string;

  @CreateDateColumn({ name: 'detectado_en' })
  detectadoEn: Date;
}
