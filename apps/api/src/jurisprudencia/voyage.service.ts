import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const VOYAGE_MODEL = 'voyage-3.5';
export const VOYAGE_EMBEDDING_DIMENSION = 1024;

interface VoyageEmbeddingResponse {
  data: { embedding: number[] }[];
}

@Injectable()
export class VoyageService {
  constructor(private readonly configService: ConfigService) {}

  async embed(
    texts: string[],
    inputType: 'query' | 'document',
  ): Promise<number[][]> {
    const response = await fetch('https://api.voyageai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.configService.getOrThrow<string>('VOYAGE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: texts,
        model: VOYAGE_MODEL,
        input_type: inputType,
        output_dimension: VOYAGE_EMBEDDING_DIMENSION,
      }),
    });

    if (!response.ok) {
      const detalle = await response.text().catch(() => '');
      throw new InternalServerErrorException(
        `No se pudo generar el embedding (Voyage respondió ${response.status}): ${detalle}`,
      );
    }

    const data = (await response.json()) as VoyageEmbeddingResponse;
    return data.data.map((d) => d.embedding);
  }

  toVectorLiteral(embedding: number[]): string {
    return `[${embedding.join(',')}]`;
  }
}
