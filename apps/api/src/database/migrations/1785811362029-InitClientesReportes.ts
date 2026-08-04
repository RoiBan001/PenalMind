import { MigrationInterface, QueryRunner } from "typeorm";

export class InitClientesReportes1785811362029 implements MigrationInterface {
    name = 'InitClientesReportes1785811362029'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."reportes_tipo_enum" AS ENUM('SEGUIMIENTO', 'PERICIAL', 'AUDIENCIA', 'GENERAL')`);
        await queryRunner.query(`CREATE TYPE "public"."reportes_estado_enum" AS ENUM('BORRADOR', 'FINALIZADO')`);
        await queryRunner.query(`CREATE TABLE "reportes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cliente_id" uuid NOT NULL, "titulo" character varying(200) NOT NULL, "tipo" "public"."reportes_tipo_enum" NOT NULL DEFAULT 'GENERAL', "contenido" text NOT NULL, "estado" "public"."reportes_estado_enum" NOT NULL DEFAULT 'BORRADOR', "creadoPorSub" character varying(255) NOT NULL, "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4204634633cb4099bc06b27a17e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."clientes_tipodocumento_enum" AS ENUM('CC', 'CE', 'TI', 'PPT', 'NIT')`);
        await queryRunner.query(`CREATE TYPE "public"."clientes_estado_enum" AS ENUM('ACTIVO', 'INACTIVO')`);
        await queryRunner.query(`CREATE TABLE "clientes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tipoDocumento" "public"."clientes_tipodocumento_enum" NOT NULL DEFAULT 'CC', "numeroDocumento" character varying(30) NOT NULL, "nombres" character varying(120) NOT NULL, "apellidos" character varying(120) NOT NULL, "email" character varying(150), "telefono" character varying(30), "direccion" character varying(255), "ciudad" character varying(100), "fechaNacimiento" date, "notas" text, "estado" "public"."clientes_estado_enum" NOT NULL DEFAULT 'ACTIVO', "creadoPorSub" character varying(255) NOT NULL, "creadoPorNombre" character varying(150), "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d76bf3571d906e4e86470482c08" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_bf6d3ba0236c7820d60597e05c" ON "clientes"  ("numeroDocumento") `);
        await queryRunner.query(`ALTER TABLE "reportes" ADD CONSTRAINT "FK_559d76352630b07f14d61237839" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reportes" DROP CONSTRAINT "FK_559d76352630b07f14d61237839"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bf6d3ba0236c7820d60597e05c"`);
        await queryRunner.query(`DROP TABLE "clientes"`);
        await queryRunner.query(`DROP TYPE "public"."clientes_estado_enum"`);
        await queryRunner.query(`DROP TYPE "public"."clientes_tipodocumento_enum"`);
        await queryRunner.query(`DROP TABLE "reportes"`);
        await queryRunner.query(`DROP TYPE "public"."reportes_estado_enum"`);
        await queryRunner.query(`DROP TYPE "public"."reportes_tipo_enum"`);
    }

}
