import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Persona } from '../../personas/entities/persona.entity';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ length: 255 })
  keycloakId: string;

  @Index({ unique: true })
  @Column({ length: 150 })
  username: string;

  @Column({ default: true })
  enabled: boolean;

  @OneToOne(() => Persona, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'persona_id' })
  persona: Persona;

  @Index({ unique: true })
  @Column({ name: 'persona_id' })
  personaId: string;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
