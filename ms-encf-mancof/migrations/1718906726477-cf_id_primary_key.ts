import { MigrationInterface, QueryRunner } from "typeorm";

export class CfIdPrimaryKey1718906726477 implements MigrationInterface {
    name = 'CfIdPrimaryKey1718906726477'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "cf"
            ADD "id" SERIAL NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf" DROP CONSTRAINT "PK_2994d31cedbf336a539467a11ba"
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ADD CONSTRAINT "PK_0faaae705b4d55453622f5e06e6" PRIMARY KEY ("id_ncf", "id")
        `);
        await queryRunner.query(`
            ALTER TABLE "branch"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "cancellation_type"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "id_ncf" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf" DROP CONSTRAINT "PK_0faaae705b4d55453622f5e06e6"
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ADD CONSTRAINT "PK_54264f06ee9e418bb0fc9205275" PRIMARY KEY ("id")
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "tipo_identificacion" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "identificacion" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "nombre" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "descripcion_tipo_comprobante" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "itbis" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "numero_comprobante" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "importe_comprobante" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "periodo" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "type_of_income"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "type_tax_receipt"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_tracer"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_item"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "economic_activity"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "enterprise_type"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "entity_email_notification"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "event_log"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "external_client_invoice"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_manual"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "itbis"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "master_data_tc"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "parameter"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "payment_method"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_segment"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            ALTER TABLE "tax_payer"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9307c3b44191b7d0a51a1f9f16" ON "cf" ("identificacion", "fecha_documento")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9307c3b44191b7d0a51a1f9f16"
        `);
        await queryRunner.query(`
            ALTER TABLE "tax_payer"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_segment"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "payment_method"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "parameter"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "master_data_tc"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "itbis"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_manual"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "external_client_invoice"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "event_log"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "entity_email_notification"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "enterprise_type"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "economic_activity"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_item"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_tracer"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "type_tax_receipt"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "type_of_income"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "periodo"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "importe_comprobante"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "numero_comprobante"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "itbis"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "descripcion_tipo_comprobante"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "nombre"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "identificacion"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "tipo_identificacion"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cf" DROP CONSTRAINT "PK_54264f06ee9e418bb0fc9205275"
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ADD CONSTRAINT "PK_0faaae705b4d55453622f5e06e6" PRIMARY KEY ("id_ncf", "id")
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ALTER COLUMN "id_ncf"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "cancellation_type"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "branch"
            ALTER COLUMN "processed_by" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "cf" DROP CONSTRAINT "PK_0faaae705b4d55453622f5e06e6"
        `);
        await queryRunner.query(`
            ALTER TABLE "cf"
            ADD CONSTRAINT "PK_2994d31cedbf336a539467a11ba" PRIMARY KEY ("id_ncf")
        `);
        await queryRunner.query(`
            ALTER TABLE "cf" DROP COLUMN "id"
        `);
    }

}
