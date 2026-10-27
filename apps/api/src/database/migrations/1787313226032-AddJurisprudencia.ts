import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddJurisprudencia1787313226032 implements MigrationInterface {
  name = 'AddJurisprudencia1787313226032';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Requerido para la columna "embedding" (busqueda semantica de Jurisprudencia).
    // TypeORM no tiene soporte nativo para el tipo "vector", asi que la columna
    // y su indice se administran con SQL crudo (ver tambien JurisprudenciaService).
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS vector`);

    await queryRunner.query(
      `CREATE TYPE "public"."jurisprudencias_tipo_enum" AS ENUM('SENTENCIA_CASACION_PENAL', 'SENTENCIA_CONSTITUCIONAL', 'SENTENCIA_TRIBUNAL', 'LEY', 'DECRETO', 'OTRO')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."jurisprudencias_fuente_enum" AS ENUM('MANUAL', 'DATOS_GOV_CO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "jurisprudencias" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tipo" "public"."jurisprudencias_tipo_enum" NOT NULL, "corporacion" character varying(255), "identificador" character varying(150) NOT NULL, "fecha" date, "magistradoPonente" character varying(255), "tema" character varying(255), "resumen" text, "textoCompleto" text, "fuenteUrl" character varying(500), "storageKey" character varying(500), "fuente" "public"."jurisprudencias_fuente_enum" NOT NULL DEFAULT 'MANUAL', "creadoPorSub" character varying(255), "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b112bb42fd78a3efc3e678c8919" PRIMARY KEY ("id"))`,
    );

    // voyage-3.5 con output_dimension=1024 (ver VOYAGE_EMBEDDING_DIMENSION).
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" ADD COLUMN "embedding" vector(1024)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_jurisprudencias_embedding" ON "jurisprudencias" USING hnsw ("embedding" vector_cosine_ops)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_jurisprudencias_embedding"`,
    );
    await queryRunner.query(`DROP TABLE "jurisprudencias"`);
    await queryRunner.query(`DROP TYPE "public"."jurisprudencias_fuente_enum"`);
    await queryRunner.query(`DROP TYPE "public"."jurisprudencias_tipo_enum"`);
  }
}
