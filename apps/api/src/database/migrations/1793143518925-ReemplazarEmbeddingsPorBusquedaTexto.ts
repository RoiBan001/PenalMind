import { MigrationInterface, QueryRunner } from 'typeorm';

// La busqueda de jurisprudencia deja de usar embeddings (Voyage + pgvector) y
// pasa a ser busqueda de texto completo en español de Postgres, con Claude
// expandiendo la consulta y eligiendo los resultados relevantes (ver
// JurisprudenciaService.buscarSemantico).
//
// "busqueda" es una columna generada: Postgres la recalcula sola en cada
// INSERT/UPDATE, asi que el codigo no tiene que mantenerla. Pesos: A para
// identificador/tema (coincidir ahi pesa mas), B para el resumen y C para el
// texto completo, recortado a 200K caracteres (tsvector admite hasta 1MB).
export class ReemplazarEmbeddingsPorBusquedaTexto1793143518925 implements MigrationInterface {
  name = 'ReemplazarEmbeddingsPorBusquedaTexto1793143518925';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_jurisprudencias_embedding"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" DROP COLUMN IF EXISTS "embedding"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" ADD COLUMN "busqueda" tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('spanish', coalesce("identificador", '')), 'A') ||
        setweight(to_tsvector('spanish', coalesce("tema", '')), 'A') ||
        setweight(to_tsvector('spanish', coalesce("corporacion", '')), 'B') ||
        setweight(to_tsvector('spanish', coalesce("resumen", '')), 'B') ||
        setweight(to_tsvector('spanish', left(coalesce("textoCompleto", ''), 200000)), 'C')
      ) STORED`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_jurisprudencias_busqueda" ON "jurisprudencias" USING gin ("busqueda")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_jurisprudencias_busqueda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" DROP COLUMN "busqueda"`,
    );
    // Los vectores borrados no se recuperan: habria que regenerarlos.
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" ADD COLUMN "embedding" vector(1024)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_jurisprudencias_embedding" ON "jurisprudencias" USING hnsw ("embedding" vector_cosine_ops)`,
    );
  }
}
