import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddJurisprudenciaVigenciaYCambios1787602352498 implements MigrationInterface {
  name = 'AddJurisprudenciaVigenciaYCambios1787602352498';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."jurisprudencias_fuente_enum" ADD VALUE 'CORTE_SUPREMA_BOLETIN'`,
    );
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" ADD COLUMN "vigencia" character varying(50)`,
    );

    await queryRunner.query(
      `CREATE TABLE "jurisprudencia_cambios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "jurisprudencia_id" uuid NOT NULL, "descripcion" text NOT NULL, "detectado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e1c6c8b0f4e9d7b6f0c9a2d5e7b1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_jurisprudencia_cambios_jurisprudencia_id" ON "jurisprudencia_cambios" ("jurisprudencia_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "jurisprudencia_cambios" ADD CONSTRAINT "FK_jurisprudencia_cambios_jurisprudencia" FOREIGN KEY ("jurisprudencia_id") REFERENCES "jurisprudencias"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "jurisprudencia_cambios" DROP CONSTRAINT "FK_jurisprudencia_cambios_jurisprudencia"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_jurisprudencia_cambios_jurisprudencia_id"`,
    );
    await queryRunner.query(`DROP TABLE "jurisprudencia_cambios"`);
    await queryRunner.query(
      `ALTER TABLE "jurisprudencias" DROP COLUMN "vigencia"`,
    );
    // Postgres no permite quitar un valor de un enum directamente; revertir
    // el enum (si hace falta) requeriria recrear el tipo. Se deja fuera del
    // down() por ser una operacion destructiva poco frecuente en este caso.
  }
}
