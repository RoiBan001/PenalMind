import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Catalogo de Groq verificado en vivo (GET /openai/v1/models) el 2026-08.
// Los modelos "llama-3.x-versatile" clasicos ya no estan disponibles; este es
// el modelo open-weight de mejor calidad para razonamiento juridico en
// español que ofrece el tier gratuito.
const GROQ_MODEL = 'openai/gpt-oss-120b';

export interface HechosExtraidos {
  hechos: string;
  tipificacionPenal: string;
}

export interface PrecedenteResumen {
  identificador: string;
  corporacion?: string;
  tema?: string;
  resumen?: string;
}

interface GroqChatResponse {
  choices: { message: { content: string } }[];
}

@Injectable()
export class GroqService {
  constructor(private readonly configService: ConfigService) {}

  async extraerHechos(textoCaso: string): Promise<HechosExtraidos> {
    const contenido = await this.chat(
      [
        {
          role: 'system',
          content:
            'Eres un asistente juridico especializado en derecho penal colombiano. ' +
            'A partir del texto de un expediente, extraes los hechos relevantes y la ' +
            'posible tipificacion penal (el/los delitos que podrian aplicar segun el ' +
            'Codigo Penal colombiano). Respondes UNICAMENTE con un JSON valido de la ' +
            'forma {"hechos": "...", "tipificacionPenal": "..."}, sin texto adicional.',
        },
        {
          role: 'user',
          content: `Texto del expediente:\n\n${textoCaso.slice(0, 12000)}`,
        },
      ],
      { jsonMode: true },
    );

    try {
      const parseado = JSON.parse(contenido) as Partial<HechosExtraidos>;
      return {
        hechos: parseado.hechos ?? '',
        tipificacionPenal: parseado.tipificacionPenal ?? '',
      };
    } catch {
      throw new InternalServerErrorException(
        'La IA no devolvió un JSON válido al extraer los hechos del caso',
      );
    }
  }

  async generarInformeComparativo(
    hechos: string,
    tipificacionPenal: string,
    precedentes: PrecedenteResumen[],
  ): Promise<string> {
    const listaPrecedentes = precedentes
      .map(
        (p, i) =>
          `${i + 1}. ${p.identificador}${p.corporacion ? ` (${p.corporacion})` : ''}${p.tema ? ` — Tema: ${p.tema}` : ''}${p.resumen ? `\n   Resumen: ${p.resumen.slice(0, 800)}` : ''}`,
      )
      .join('\n\n');

    return this.chat([
      {
        role: 'system',
        content:
          'Eres un asistente juridico especializado en derecho penal colombiano. ' +
          'Te dan los hechos de un caso, su posible tipificacion penal, y una lista ' +
          'de jurisprudencia/legislacion potencialmente aplicable (encontrada por ' +
          'busqueda semantica, puede incluir precedentes poco relevantes). Escribe un ' +
          'informe comparativo breve en español, en prosa clara, que: (1) resuma los ' +
          'hechos y la tipificacion, (2) indique cuales de los precedentes listados ' +
          'son realmente aplicables y por que, descartando los que no lo sean, y ' +
          '(3) señale como podrian orientar la estrategia del caso. Aclara siempre que ' +
          'es un apoyo de referencia y no reemplaza el criterio profesional del abogado.',
      },
      {
        role: 'user',
        content: `Hechos:\n${hechos}\n\nTipificación penal preliminar:\n${tipificacionPenal}\n\nPrecedentes encontrados:\n${listaPrecedentes || 'Ninguno encontrado en el acervo.'}`,
      },
    ]);
  }

  private async chat(
    messages: { role: 'system' | 'user'; content: string }[],
    options?: { jsonMode?: boolean },
  ): Promise<string> {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.configService.getOrThrow<string>('GROQ_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages,
          temperature: 0.2,
          ...(options?.jsonMode
            ? { response_format: { type: 'json_object' } }
            : {}),
        }),
      },
    );

    if (!response.ok) {
      const detalle = await response.text().catch(() => '');
      throw new InternalServerErrorException(
        `No se pudo consultar la IA (Groq respondió ${response.status}): ${detalle}`,
      );
    }

    const data = (await response.json()) as GroqChatResponse;
    const contenido = data.choices[0]?.message?.content;
    if (!contenido) {
      throw new InternalServerErrorException('La IA no devolvió contenido');
    }
    return contenido;
  }
}
