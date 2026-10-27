import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

// Haiku 5.5 es el modelo mas economico de Claude ($0.10 / $0.50 por millon de
// tokens de entrada/salida) y alcanza de sobra para resumir, extraer hechos y
// conversar sobre un expediente. Si en algun momento la calidad no basta, el
// siguiente escalon es 'claude-sonnet-5-5' (~20x mas caro).
const CLAUDE_MODEL = 'claude-haiku-5-5';

// Las respuestas de estas tareas son cortas (un JSON, un resumen, un informe
// o una respuesta de chat); el tope solo evita que una respuesta desbocada
// consuma creditos. Incluye los tokens de razonamiento interno del modelo.
const MAX_TOKENS = 8000;

// El SDK reintenta solo los 429/5xx/errores de red respetando el
// "retry-after" que envia la API, asi que no hace falta el bucle manual que
// tenia la integracion con Groq.
const MAX_REINTENTOS = 4;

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

export interface MensajeChat {
  role: 'user' | 'assistant';
  content: string;
}

export interface CandidatoBusqueda {
  identificador: string;
  corporacion?: string;
  tema?: string;
  resumen?: string;
}

export interface CandidatoSeleccionado {
  // Posicion (0-based) dentro del arreglo de candidatos recibido.
  indice: number;
  // 0 a 100, que tan aplicable es a la consulta segun Claude.
  relevancia: number;
}

const ESQUEMA_TERMINOS = {
  type: 'object',
  properties: {
    terminos: { type: 'array', items: { type: 'string' } },
  },
  required: ['terminos'],
  additionalProperties: false,
};

const ESQUEMA_SELECCION = {
  type: 'object',
  properties: {
    seleccion: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          numero: { type: 'integer' },
          relevancia: { type: 'integer' },
        },
        required: ['numero', 'relevancia'],
        additionalProperties: false,
      },
    },
  },
  required: ['seleccion'],
  additionalProperties: false,
};

const ESQUEMA_HECHOS = {
  type: 'object',
  properties: {
    hechos: { type: 'string' },
    tipificacionPenal: { type: 'string' },
  },
  required: ['hechos', 'tipificacionPenal'],
  additionalProperties: false,
};

@Injectable()
export class ClaudeService {
  private readonly logger = new Logger(ClaudeService.name);
  private readonly client: Anthropic;

  constructor(configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: configService.getOrThrow<string>('ANTHROPIC_API_KEY'),
      maxRetries: MAX_REINTENTOS,
    });
  }

  async extraerHechos(textoCaso: string): Promise<HechosExtraidos> {
    // Structured outputs: la API garantiza que la respuesta cumple el
    // esquema, asi que no hace falta pedir "responde solo con JSON".
    const contenido = await this.chat(
      'Eres un asistente juridico especializado en derecho penal colombiano. ' +
        'A partir del texto de un expediente, extraes los hechos relevantes y la ' +
        'posible tipificacion penal (el/los delitos que podrian aplicar segun el ' +
        'Codigo Penal colombiano).',
      [
        {
          role: 'user',
          content: `Texto del expediente:\n\n${textoCaso.slice(0, 12000)}`,
        },
      ],
      { esquemaJson: ESQUEMA_HECHOS },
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

    return this.chat(
      'Eres un asistente juridico especializado en derecho penal colombiano. ' +
        'Te dan los hechos de un caso, su posible tipificacion penal, y una lista ' +
        'de jurisprudencia/legislacion potencialmente aplicable (encontrada por ' +
        'busqueda semantica, puede incluir precedentes poco relevantes). Escribe un ' +
        'informe comparativo breve en español, en prosa clara, que: (1) resuma los ' +
        'hechos y la tipificacion, (2) indique cuales de los precedentes listados ' +
        'son realmente aplicables y por que, descartando los que no lo sean, y ' +
        '(3) señale como podrian orientar la estrategia del caso. Aclara siempre que ' +
        'es un apoyo de referencia y no reemplaza el criterio profesional del abogado.',
      [
        {
          role: 'user',
          content: `Hechos:\n${hechos}\n\nTipificación penal preliminar:\n${tipificacionPenal}\n\nPrecedentes encontrados:\n${listaPrecedentes || 'Ninguno encontrado en el acervo.'}`,
        },
      ],
    );
  }

  // Conversacion de multiples turnos con historial completo, usada por el
  // chat de IA por expediente. El system prompt (documentos del expediente +
  // precedentes) se cachea: en una misma conversacion se reenvia casi igual
  // en cada mensaje y la lectura desde cache cuesta ~10% del precio normal.
  async responderChat(
    systemPrompt: string,
    mensajes: MensajeChat[],
  ): Promise<string> {
    return this.chat(systemPrompt, mensajes, { cachearSystem: true });
  }

  // Paso 1 de la busqueda (ver JurisprudenciaService.buscarSemantico):
  // traduce una consulta en lenguaje natural (o los hechos de un caso) a
  // terminos que si aparecen en el texto de sentencias y leyes, para la
  // busqueda de texto completo de Postgres.
  async expandirConsulta(consulta: string): Promise<string[]> {
    const contenido = await this.chat(
      'Eres un asistente juridico especializado en derecho penal colombiano. ' +
        'Conviertes una consulta (o los hechos de un caso) en términos de ' +
        'búsqueda para encontrar jurisprudencia y legislación colombiana por ' +
        'coincidencia de texto. Devuelve entre 6 y 12 términos en español, de ' +
        '1 a 3 palabras cada uno: nombres de delitos y figuras jurídicas, ' +
        'artículos del Código Penal o de Procedimiento Penal (p. ej. ' +
        '"artículo 240"), sinónimos y el vocabulario que usarían las cortes. ' +
        'Usa tildes correctamente.',
      [{ role: 'user', content: consulta.slice(0, 4000) }],
      { esquemaJson: ESQUEMA_TERMINOS },
    );
    try {
      const { terminos } = JSON.parse(contenido) as { terminos?: string[] };
      return (terminos ?? []).filter((t) => t.trim());
    } catch {
      throw new InternalServerErrorException(
        'La IA no devolvió un JSON válido al preparar la búsqueda',
      );
    }
  }

  // Paso 2 de la busqueda: de los candidatos que encontro Postgres, elige los
  // realmente aplicables a la consulta y los ordena por relevancia.
  async seleccionarRelevantes(
    consulta: string,
    candidatos: CandidatoBusqueda[],
    maximo: number,
  ): Promise<CandidatoSeleccionado[]> {
    const lista = candidatos
      .map(
        (c, i) =>
          `[${i + 1}] ${c.identificador}${c.corporacion ? ` (${c.corporacion})` : ''}${c.tema ? ` — Tema: ${c.tema}` : ''}${c.resumen ? `\n    ${c.resumen.slice(0, 300)}` : ''}`,
      )
      .join('\n');

    const contenido = await this.chat(
      'Eres un asistente juridico especializado en derecho penal colombiano. ' +
        'Te dan una consulta y una lista numerada de jurisprudencia/legislación ' +
        'colombiana encontrada por coincidencia de texto (muchas pueden no ser ' +
        `relevantes). Elige como máximo ${maximo} que realmente sirvan para la ` +
        'consulta, ordenadas de más a menos relevante, y asigna a cada una una ' +
        'relevancia de 0 a 100. Omite las que no apliquen; si ninguna aplica, ' +
        'devuelve la lista vacía.',
      [
        {
          role: 'user',
          content: `Consulta:\n${consulta.slice(0, 4000)}\n\nCandidatos:\n${lista}`,
        },
      ],
      { esquemaJson: ESQUEMA_SELECCION },
    );
    try {
      const { seleccion } = JSON.parse(contenido) as {
        seleccion?: { numero: number; relevancia: number }[];
      };
      const vistos = new Set<number>();
      return (seleccion ?? [])
        .map((s) => ({
          indice: s.numero - 1,
          relevancia: Math.min(100, Math.max(0, s.relevancia)),
        }))
        .filter((s) => {
          const valido =
            s.indice >= 0 &&
            s.indice < candidatos.length &&
            !vistos.has(s.indice);
          vistos.add(s.indice);
          return valido;
        })
        .slice(0, maximo);
    } catch {
      throw new InternalServerErrorException(
        'La IA no devolvió un JSON válido al seleccionar precedentes',
      );
    }
  }

  // Usado por el enriquecimiento automatico de sentencias de Corte
  // Constitucional (ver IngestaDatosGovService): genera el "resumen" a partir
  // del texto completo obtenido de la relatoria oficial.
  async resumirSentencia(textoCompleto: string): Promise<string> {
    return this.chat(
      'Eres un asistente juridico especializado en derecho penal colombiano. ' +
        'A partir del texto completo de una sentencia de la Corte Constitucional ' +
        'de Colombia, redactas un resumen breve y neutral en español (4 a 6 ' +
        'frases) que indique el problema jurídico, la decisión adoptada, y la ' +
        'regla o sub-regla que sienta el fallo. No agregues opiniones ni ' +
        'información que no esté en el texto. Responde únicamente con el ' +
        'resumen, sin encabezados ni listas.',
      [
        {
          role: 'user',
          content: `Texto de la sentencia:\n\n${textoCompleto.slice(0, 15000)}`,
        },
      ],
    );
  }

  private async chat(
    system: string,
    messages: MensajeChat[],
    options?: {
      esquemaJson?: Record<string, unknown>;
      cachearSystem?: boolean;
    },
  ): Promise<string> {
    let response: Anthropic.Message;
    try {
      response = await this.client.messages.create({
        model: CLAUDE_MODEL,
        max_tokens: MAX_TOKENS,
        system: [
          {
            type: 'text',
            text: system,
            ...(options?.cachearSystem
              ? { cache_control: { type: 'ephemeral' as const } }
              : {}),
          },
        ],
        messages,
        // Esfuerzo bajo: estas tareas son de resumen/extraccion y no se
        // benefician de razonamiento largo, que ademas se cobra como salida.
        output_config: {
          effort: 'low',
          ...(options?.esquemaJson
            ? {
                format: {
                  type: 'json_schema' as const,
                  schema: options.esquemaJson,
                },
              }
            : {}),
        },
      });
    } catch (error) {
      throw this.traducirError(error);
    }

    if (response.stop_reason === 'refusal') {
      throw new InternalServerErrorException(
        'La IA se negó a responder esta solicitud',
      );
    }
    if (response.stop_reason === 'max_tokens') {
      this.logger.warn(
        `Respuesta de Claude truncada por max_tokens (${MAX_TOKENS})`,
      );
    }

    const contenido = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');
    if (!contenido) {
      throw new InternalServerErrorException('La IA no devolvió contenido');
    }
    return contenido;
  }

  private traducirError(error: unknown): Error {
    if (error instanceof Anthropic.AuthenticationError) {
      return new InternalServerErrorException(
        'No se pudo consultar la IA: la ANTHROPIC_API_KEY es inválida o caducó',
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      return new InternalServerErrorException(
        `No se pudo consultar la IA (Claude siguió respondiendo 429 tras ${MAX_REINTENTOS} reintentos)`,
      );
    }
    if (error instanceof Anthropic.APIError) {
      return new InternalServerErrorException(
        `No se pudo consultar la IA (Claude respondió ${error.status}): ${error.message}`,
      );
    }
    return new InternalServerErrorException(
      `No se pudo consultar la IA: ${String(error)}`,
    );
  }
}
