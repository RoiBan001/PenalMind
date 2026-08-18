import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDocumentos1787016933735 implements MigrationInterface {
    name = 'AddDocumentos1787016933735'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."documento_versiones_estadoocr_enum" AS ENUM('PENDIENTE', 'PROCESANDO', 'COMPLETADO', 'SIN_TEXTO', 'FALLIDO')`);
        await queryRunner.query(`CREATE TABLE "documento_versiones" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "documento_id" uuid NOT NULL, "version" integer NOT NULL, "storageKey" character varying(500) NOT NULL, "nombreOriginal" character varying(255) NOT NULL, "mimeType" character varying(150) NOT NULL, "tamanoBytes" integer NOT NULL, "textoExtraido" text, "estadoOcr" "public"."documento_versiones_estadoocr_enum" NOT NULL DEFAULT 'PENDIENTE', "subidoPorSub" character varying(255) NOT NULL, "subidoPorNombre" character varying(150), "subido_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_803dc065f6a3640fad10957ca40" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "documentos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "expediente_id" uuid NOT NULL, "nombre" character varying(200) NOT NULL, "categoria" character varying(100), "creadoPorSub" character varying(255) NOT NULL, "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_30b7ee230a352e7582842d1dc02" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "documento_versiones" ADD CONSTRAINT "FK_0c5d6bd88c889959ea46995c1c6" FOREIGN KEY ("documento_id") REFERENCES "documentos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "documentos" ADD CONSTRAINT "FK_c2db5de4f75734627dce4357cb1" FOREIGN KEY ("expediente_id") REFERENCES "expedientes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "documentos" DROP CONSTRAINT "FK_c2db5de4f75734627dce4357cb1"`);
        await queryRunner.query(`ALTER TABLE "documento_versiones" DROP CONSTRAINT "FK_0c5d6bd88c889959ea46995c1c6"`);
        await queryRunner.query(`DROP TABLE "documentos"`);
        await queryRunner.query(`DROP TABLE "documento_versiones"`);
        await queryRunner.query(`DROP TYPE "public"."documento_versiones_estadoocr_enum"`);
    }

}
