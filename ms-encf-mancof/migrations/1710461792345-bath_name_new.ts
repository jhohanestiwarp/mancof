import { MigrationInterface, QueryRunner } from "typeorm";

export class BathNameNew1710461792345 implements MigrationInterface {
    name = 'BathNameNew1710461792345'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "batch_main" (
                "id" SERIAL NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "metadata" jsonb,
                "name" character varying(100) NOT NULL,
                "status" character varying(20) NOT NULL DEFAULT 'pending',
                CONSTRAINT "PK_07afb39c6a6d51d6e0b93cbf87c" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "batch_main"."created_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "batch_main"."metadata" IS 'Datos adicionales que proporcionan contexto y describen otros datos';
            COMMENT ON COLUMN "batch_main"."name" IS 'Identificacion del Lote';
            COMMENT ON COLUMN "batch_main"."status" IS 'Estado del lote'
        `);
        await queryRunner.query(`
            CREATE TABLE "batch_detail" (
                "id" SERIAL NOT NULL,
                "master_data_tc_id" integer,
                "num_txn" character varying(50) NOT NULL,
                "ecf" jsonb NOT NULL,
                "response" jsonb,
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "status" character varying(20) NOT NULL DEFAULT 'pending',
                "batch_id" integer NOT NULL,
                CONSTRAINT "UQ_e35a5724fd889c0b1dfe3d8e4cb" UNIQUE ("master_data_tc_id"),
                CONSTRAINT "PK_71b7cc82108a36d05bc1bf936b4" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "batch_detail"."master_data_tc_id" IS 'Registro de master_data_tc';
            COMMENT ON COLUMN "batch_detail"."num_txn" IS 'Codigo de transaccion';
            COMMENT ON COLUMN "batch_detail"."ecf" IS 'Ecf a procesar';
            COMMENT ON COLUMN "batch_detail"."response" IS 'Respuesta de la DGII';
            COMMENT ON COLUMN "batch_detail"."updated_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "batch_detail"."status" IS 'Estado del registro'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e35a5724fd889c0b1dfe3d8e4c" ON "batch_detail" ("master_data_tc_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_5a2a04741c9880eb77fd661a4c" ON "batch_detail" ("num_txn")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6c78c17503de27bce80827fda6" ON "batch_detail" ("status")
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_5095046c97f3ee6400e32170fe"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ALTER COLUMN "seq"
            SET NOT NULL
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."client_code" IS 'Código del cliente'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."exchange" IS 'Tasa de cambio'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."amount" IS 'Monto'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."client_name" IS 'Nombre del cliente'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."status" IS 'Estado'
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_5095046c97f3ee6400e32170fe" ON "ecf" ("sequential_id", "seq")
        `);
        await queryRunner.query(`
            ALTER TABLE "batch_detail"
            ADD CONSTRAINT "FK_66754ef84815fc028067f58f38e" FOREIGN KEY ("batch_id") REFERENCES "batch_main"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "batch_detail" DROP CONSTRAINT "FK_66754ef84815fc028067f58f38e"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_5095046c97f3ee6400e32170fe"
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."status" IS 'Identificación'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."client_name" IS 'Identificación'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."amount" IS 'Tasa'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."exchange" IS 'Tasa'
        `);
        await queryRunner.query(`
            COMMENT ON COLUMN "master_data_tc"."client_code" IS 'Códico del cliente'
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ALTER COLUMN "seq" DROP NOT NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_5095046c97f3ee6400e32170fe" ON "ecf" ("seq", "sequential_id")
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6c78c17503de27bce80827fda6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_5a2a04741c9880eb77fd661a4c"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e35a5724fd889c0b1dfe3d8e4c"
        `);
        await queryRunner.query(`
            DROP TABLE "batch_detail"
        `);
        await queryRunner.query(`
            DROP TABLE "batch_main"
        `);
    }

}
