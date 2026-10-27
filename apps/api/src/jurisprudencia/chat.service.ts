import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from '../expedientes/expedientes.service';
import type { Expediente } from '../expedientes/entities/expediente.entity';
import { DocumentosService } from '../documentos/documentos.service';
import { JurisprudenciaService } from './jurisprudencia.service';
import type { JurisprudenciaConDistancia } from './jurisprudencia.service';
import { ClaudeService, type MensajeChat } from './claude.service';
import {
  ChatMensaje,
  FuenteChatMensaje,
  RolMensajeChat,
} from './entities/chat-mensaje.entity';

const CANTIDAD_PRECEDENTES = 5;
const LARGO_MAXIMO_DOCUMENTOS = 12000;
// Limite de turnos previos que se reenvian al modelo en cada mensaje: el
// historial completo se persiste siempre, pero solo se reproducen los
// ultimos N turnos para no hacer crecer el prompt (y el costo/latencia) sin
// limite en conversaciones largas.
const MAXIMO_TURNOS_EN_PROMPT = 20;

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMensaje)
    private readonly chatMensajeRepository: Repository<ChatMensaje>,
    private readonly expedientesService: ExpedientesService,
    private readonly documentosService: DocumentosService,
    private readonly jurisprudenciaService: JurisprudenciaService,
    private readonly claudeService: ClaudeService,
  ) {}

  async obtenerHistorial(
    expedienteId: string,
    user: AuthenticatedUser,
  ): Promise<ChatMensaje[]> {
    await this.expedientesService.assertCanView(expedienteId, user);
    return this.chatMensajeRepository.find({
      where: { expedienteId },
      order: { createdAt: 'ASC' },
    });
  }

  async enviarMensaje(
    expedienteId: string,
    mensaje: string,
    user: AuthenticatedUser,
  ): Promise<ChatMensaje> {
    const expediente = await this.expedientesService.assertCanView(
      expedienteId,
      user,
    );
    const documentos = await this.documentosService.findAll(expedienteId, user);

    const textoDocumentos = documentos
      .flatMap((documento) => documento.versiones)
      .map((version) => version.textoExtraido)
      .filter((texto): texto is string => Boolean(texto?.trim()))
      .join('\n\n---\n\n')
      .slice(0, LARGO_MAXIMO_DOCUMENTOS);

    const precedentes = await this.jurisprudenciaService.buscarSemantico(
      mensaje,
      CANTIDAD_PRECEDENTES,
    );

    await this.chatMensajeRepository.save(
      this.chatMensajeRepository.create({
        expedienteId,
        rol: RolMensajeChat.USUARIO,
        contenido: mensaje,
        creadoPorSub: user.sub,
        creadoPorNombre: user.name ?? user.username,
      }),
    );

    const historial = await this.chatMensajeRepository.find({
      where: { expedienteId },
      order: { createdAt: 'ASC' },
    });

    const systemPrompt = this.construirSystemPrompt(
      expediente,
      textoDocumentos,
      precedentes,
    );
    const mensajes: MensajeChat[] = historial
      .slice(-MAXIMO_TURNOS_EN_PROMPT)
      .map((m) => ({
        role:
          m.rol === RolMensajeChat.USUARIO
            ? ('user' as const)
            : ('assistant' as const),
        content: m.contenido,
      }));
    // Claude exige que la conversacion empiece con un turno "user": si el
    // recorte de arriba deja un mensaje de la IA al inicio, se descarta.
    if (mensajes[0]?.role === 'assistant') mensajes.shift();

    const respuesta = await this.claudeService.responderChat(
      systemPrompt,
      mensajes,
    );

    const fuentes: FuenteChatMensaje[] = precedentes.map((p) => ({
      id: p.id,
      identificador: p.identificador,
      tema: p.tema,
      distancia: p.distancia,
    }));

    return this.chatMensajeRepository.save(
      this.chatMensajeRepository.create({
        expedienteId,
        rol: RolMensajeChat.ASISTENTE_IA,
        contenido: respuesta,
        fuentes,
      }),
    );
  }

  private construirSystemPrompt(
    expediente: Expediente,
    textoDocumentos: string,
    precedentes: JurisprudenciaConDistancia[],
  ): string {
    const listaPrecedentes = precedentes
      .map(
        (p, i) =>
          `${i + 1}. ${p.identificador}${p.corporacion ? ` (${p.corporacion})` : ''}${p.tema ? ` — Tema: ${p.tema}` : ''}${p.resumen ? `\n   Resumen: ${p.resumen.slice(0, 500)}` : ''}`,
      )
      .join('\n\n');

    return (
      'Eres un asistente jurídico especializado en derecho penal colombiano, ' +
      'integrado en un sistema de gestión de casos para abogados penalistas. ' +
      'Debes basar tus respuestas ÚNICAMENTE en el derecho y la jurisprudencia ' +
      'de Colombia: no cites, apliques ni inventes jurisprudencia, legislación ' +
      'o doctrina de otros países. Si la lista de precedentes de abajo no trae ' +
      'nada realmente relevante, dilo explícitamente en vez de rellenar con ' +
      'conocimiento genérico o de otras jurisdicciones. Aclara siempre que eres ' +
      'un apoyo de referencia y no reemplazas el criterio profesional del abogado.\n\n' +
      `Cliente: ${expediente.cliente.nombres} ${expediente.cliente.apellidos}\n` +
      `Expediente: ${expediente.numeroRadicado ?? 'sin radicado'}` +
      `${expediente.delito ? ` — Delito: ${expediente.delito}` : ''}\n\n` +
      `Documentos del expediente (texto extraído):\n${textoDocumentos || 'Sin texto extraído todavía.'}\n\n` +
      'Jurisprudencia y legislación colombiana relacionada (búsqueda semántica ' +
      `sobre el acervo):\n${listaPrecedentes || 'Ninguna encontrada en el acervo.'}`
    );
  }
}
