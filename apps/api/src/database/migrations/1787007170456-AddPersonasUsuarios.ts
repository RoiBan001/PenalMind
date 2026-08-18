import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPersonasUsuarios1787007170456 implements MigrationInterface {
    name = 'AddPersonasUsuarios1787007170456'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "keycloakId" character varying(255) NOT NULL, "username" character varying(150) NOT NULL, "enabled" boolean NOT NULL DEFAULT true, "persona_id" uuid NOT NULL, "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_899199fd151861c079720cc508" UNIQUE ("persona_id"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_a9224fea03520519e9b3ca7d1a" ON "usuarios"  ("keycloakId") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_9f78cfde576fc28f279e2b7a9c" ON "usuarios"  ("username") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_899199fd151861c079720cc508" ON "usuarios"  ("persona_id") `);
        await queryRunner.query(`CREATE TYPE "public"."personas_rol_enum" AS ENUM('admin', 'abogado', 'asistente')`);
        await queryRunner.query(`CREATE TABLE "personas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nombre" character varying(120) NOT NULL, "apellido" character varying(120) NOT NULL, "correo" character varying(150) NOT NULL, "telefono" character varying(30), "rol" "public"."personas_rol_enum" NOT NULL, "creado_en" TIMESTAMP NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_714aa5d028f8f3e6645e971cecd" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_ff907fe5bec1743e6bac9eedc9" ON "personas"  ("correo") `);
        await queryRunner.query(`ALTER TABLE "usuarios" ADD CONSTRAINT "FK_899199fd151861c079720cc508f" FOREIGN KEY ("persona_id") REFERENCES "personas"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "usuarios" DROP CONSTRAINT "FK_899199fd151861c079720cc508f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ff907fe5bec1743e6bac9eedc9"`);
        await queryRunner.query(`DROP TABLE "personas"`);
        await queryRunner.query(`DROP TYPE "public"."personas_rol_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_899199fd151861c079720cc508"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9f78cfde576fc28f279e2b7a9c"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a9224fea03520519e9b3ca7d1a"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
    }

}
