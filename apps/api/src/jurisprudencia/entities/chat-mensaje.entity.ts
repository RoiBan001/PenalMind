import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Expediente } from '../../expedientes/entities/expediente.entity';

export enum RolMensajeChat {
  USUARIO = 'USUARIO',
  ASISTENTE_IA = 'ASISTENTE_IA',
}

// Fuente de jurisprudencia citada en una respuesta de la IA. Se guarda junto
// con el mensaje (jsonb) para poder volver a mostrarla al recargar el
// historial sin tener que repetir la busqueda semantica.
export interface FuenteChatMensaje {
  id: string;
  identificador: string;
  tema?: string;
  distancia: number;
}

@Entity('chat_mensajes')
export class ChatMensaje {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Expediente, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'expediente_id' })
  expediente: Expediente;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column({ type: 'enum', enum: RolMensajeChat })
  rol: RolMensajeChat;

  @Column({ type: 'text' })
  contenido: string;

  @Column({ type: 'jsonb', nullable: true })
  fuentes?: FuenteChatMensaje[];

  @Column({ length: 255, nullable: true })
  creadoPorSub?: string;

  @Column({ length: 150, nullable: true })
  creadoPorNombre?: string;

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;
}
