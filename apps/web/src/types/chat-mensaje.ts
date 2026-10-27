export enum RolMensajeChat {
  USUARIO = 'USUARIO',
  ASISTENTE_IA = 'ASISTENTE_IA',
}

export interface FuenteChatMensaje {
  id: string;
  identificador: string;
  tema?: string;
  distancia: number;
}

export interface ChatMensaje {
  id: string;
  expedienteId: string;
  rol: RolMensajeChat;
  contenido: string;
  fuentes?: FuenteChatMensaje[];
  creadoPorSub?: string;
  creadoPorNombre?: string;
  createdAt: string;
}
