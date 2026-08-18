import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from '../../auth/role.enum';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('personas')
export class Persona {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  nombre: string;

  @Column({ length: 120 })
  apellido: string;

  @Index({ unique: true })
  @Column({ length: 150 })
  correo: string;

  @Column({ length: 30, nullable: true })
  telefono?: string;

  @Column({ type: 'enum', enum: Role })
  rol: Role;

  @OneToOne(() => Usuario, (usuario) => usuario.persona)
  usuario?: Usuario;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
