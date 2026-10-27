import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddChatMensajes1787595265969 implements MigrationInterface {
  name = 'AddChatMensajes1787595265969';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."chat_mensajes_rol_enum" AS ENUM('USUARIO', 'ASISTENTE_IA')`,
    );
    await queryRunner.query(
      `CREATE TABLE "chat_mensajes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "expediente_id" uuid NOT NULL, "rol" "public"."chat_mensajes_rol_enum" NOT NULL, "contenido" text NOT NULL, "fuentes" jsonb, "creadoPorSub" character varying(255), "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_9d2c1e40e0f6b7e2b0e6b2a2b40" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_chat_mensajes_expediente_id" ON "chat_mensajes" ("expediente_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "chat_mensajes" ADD CONSTRAINT "FK_chat_mensajes_expediente" FOREIGN KEY ("expediente_id") REFERENCES "expedientes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "chat_mensajes" DROP CONSTRAINT "FK_chat_mensajes_expediente"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_chat_mensajes_expediente_id"`,
    );
    await queryRunner.query(`DROP TABLE "chat_mensajes"`);
    await queryRunner.query(`DROP TYPE "public"."chat_mensajes_rol_enum"`);
  }
}
