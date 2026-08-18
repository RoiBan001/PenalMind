import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExpedientesActuaciones1787013465736
  implements MigrationInterface
{
  name = 'AddExpedientesActuaciones1787013465736';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // El rename preserva el valor viejo (un id de CLIENTE) en una columna que
    // ahora se llama expediente_id. Se corrige mas abajo, antes de agregar la
    // FK hacia "expedientes".
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_559d76352630b07f14d61237839"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" RENAME COLUMN "cliente_id" TO "expediente_id"`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."actuaciones_tipo_enum" AS ENUM('AUDIENCIA', 'MEMORIAL', 'NOTIFICACION', 'DECISION', 'CAMBIO_ETAPA', 'OTRO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "actuaciones" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "expediente_id" uuid NOT NULL, "fecha" date NOT NULL, "tipo" "public"."actuaciones_tipo_enum" NOT NULL DEFAULT 'OTRO', "descripcion" text NOT NULL, "creadoPorSub" character varying(255) NOT NULL, "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2992be63ec5035983c65f040d5e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."expedientes_etapaprocesal_enum" AS ENUM('INDAGACION', 'IMPUTACION', 'INVESTIGACION', 'ACUSACION', 'AUDIENCIA_PREPARATORIA', 'JUICIO_ORAL', 'SENTENCIA', 'APELACION', 'CASACION', 'EJECUCION_PENAS', 'PRECLUSION', 'PRINCIPIO_OPORTUNIDAD', 'PREACUERDO', 'ARCHIVO_FISCALIA')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."expedientes_estado_enum" AS ENUM('ACTIVO', 'SUSPENDIDO', 'CERRADO', 'ARCHIVADO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "expedientes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cliente_id" uuid NOT NULL, "numeroRadicado" character varying(100), "delito" character varying(255), "etapaProcesal" "public"."expedientes_etapaprocesal_enum" NOT NULL DEFAULT 'INDAGACION', "estado" "public"."expedientes_estado_enum" NOT NULL DEFAULT 'ACTIVO', "abogado_responsable_id" uuid, "fechaApertura" date, "resumen" text, "creadoPorSub" character varying(255) NOT NULL, "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a5ea29a2665df2319ecbb8f4408" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "expediente_compartidos" ("expediente_id" uuid NOT NULL, "persona_id" uuid NOT NULL, CONSTRAINT "PK_2f64cb5029b67e1cf33218295a0" PRIMARY KEY ("expediente_id", "persona_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2df41fb3250735029509d1fcf9" ON "expediente_compartidos"  ("expediente_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6f0409cbd07569fee0230055b4" ON "expediente_compartidos"  ("persona_id") `,
    );

    // --- Migracion de datos ---
    // Los reportes existentes apuntan (via el rename de arriba) a un id de
    // Cliente en vez de un Expediente. Creamos un Expediente placeholder por
    // cada Cliente que ya tenia reportes, y re-apuntamos esos reportes.
    const clientesConReportes: { expediente_id: string }[] =
      await queryRunner.query(`SELECT DISTINCT expediente_id FROM "reportes"`);

    const responsables: { id: string }[] = await queryRunner.query(
      `SELECT id FROM "personas" WHERE rol IN ('abogado', 'admin') ORDER BY creado_en ASC LIMIT 1`,
    );
    const abogadoResponsableId = responsables[0]?.id ?? null;

    for (const { expediente_id: clienteId } of clientesConReportes) {
      const [{ id: nuevoExpedienteId }] = await queryRunner.query(
        `INSERT INTO "expedientes" ("cliente_id", "abogado_responsable_id", "resumen", "creadoPorSub")
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [
          clienteId,
          abogadoResponsableId,
          'Expediente generado automaticamente para conservar reportes existentes antes de este modulo. Revisa y completa su informacion.',
          'system-migration',
        ],
      );
      await queryRunner.query(
        `UPDATE "reportes" SET expediente_id = $1 WHERE expediente_id = $2`,
        [nuevoExpedienteId, clienteId],
      );
    }

    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_a11eda9f19e21ca7d5722faa0da" FOREIGN KEY ("expediente_id") REFERENCES "expedientes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actuaciones" ADD CONSTRAINT "FK_6afafe7a5950e7fe2d20f8ceaf3" FOREIGN KEY ("expediente_id") REFERENCES "expedientes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "expedientes" ADD CONSTRAINT "FK_1355f69aaea76c8e5a99db974cf" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "expedientes" ADD CONSTRAINT "FK_d6fd8fc5bf1cbe8e03378b22ce4" FOREIGN KEY ("abogado_responsable_id") REFERENCES "personas"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "expediente_compartidos" ADD CONSTRAINT "FK_2df41fb3250735029509d1fcf94" FOREIGN KEY ("expediente_id") REFERENCES "expedientes"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "expediente_compartidos" ADD CONSTRAINT "FK_6f0409cbd07569fee0230055b4c" FOREIGN KEY ("persona_id") REFERENCES "personas"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "expediente_compartidos" DROP CONSTRAINT "FK_6f0409cbd07569fee0230055b4c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "expediente_compartidos" DROP CONSTRAINT "FK_2df41fb3250735029509d1fcf94"`,
    );
    await queryRunner.query(
      `ALTER TABLE "expedientes" DROP CONSTRAINT "FK_d6fd8fc5bf1cbe8e03378b22ce4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "expedientes" DROP CONSTRAINT "FK_1355f69aaea76c8e5a99db974cf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actuaciones" DROP CONSTRAINT "FK_6afafe7a5950e7fe2d20f8ceaf3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_a11eda9f19e21ca7d5722faa0da"`,
    );

    // Recuperar el cliente_id original a traves del expediente placeholder
    // antes de borrar la tabla expedientes.
    await queryRunner.query(
      `UPDATE "reportes" r SET expediente_id = e.cliente_id FROM "expedientes" e WHERE r.expediente_id = e.id`,
    );

    await queryRunner.query(`DROP INDEX "public"."IDX_6f0409cbd07569fee0230055b4"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_2df41fb3250735029509d1fcf9"`);
    await queryRunner.query(`DROP TABLE "expediente_compartidos"`);
    await queryRunner.query(`DROP TABLE "expedientes"`);
    await queryRunner.query(`DROP TYPE "public"."expedientes_estado_enum"`);
    await queryRunner.query(`DROP TYPE "public"."expedientes_etapaprocesal_enum"`);
    await queryRunner.query(`DROP TABLE "actuaciones"`);
    await queryRunner.query(`DROP TYPE "public"."actuaciones_tipo_enum"`);
    await queryRunner.query(
      `ALTER TABLE "reportes" RENAME COLUMN "expediente_id" TO "cliente_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_559d76352630b07f14d61237839" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }
}
