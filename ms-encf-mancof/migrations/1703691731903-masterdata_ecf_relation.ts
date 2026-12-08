import { MigrationInterface, QueryRunner } from "typeorm";

export class MasterdataEcfRelation1703691731903 implements MigrationInterface {
    name = 'MasterdataEcfRelation1703691731903'

    public async up(queryRunner: QueryRunner): Promise<void> {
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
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
    }

}
