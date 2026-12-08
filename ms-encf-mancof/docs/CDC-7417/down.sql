

-- migrations\1000000000001-init_database.ts
ALTER TABLE "public"."tax_payer" DROP CONSTRAINT "FK_6100e234a774e95a89c1680b709";

ALTER TABLE "public"."tax_payer" DROP CONSTRAINT "FK_989b165c3930b8580b2be66e4e0";

ALTER TABLE "public"."invoice_manual" DROP CONSTRAINT "FK_33295272fe99d16d537944f18f5";

ALTER TABLE "public"."ecf_item" DROP CONSTRAINT "FK_f5c8dfcc3aa44666a65b1ac5616";

ALTER TABLE "public"."ecf" DROP CONSTRAINT "FK_56087e9e609c3c7d37d0f3f2f35";

ALTER TABLE "public"."ecf" DROP CONSTRAINT "FK_ecf_children_parent";

ALTER TABLE "public"."ecf" DROP CONSTRAINT "FK_180469d1dfb5254e632e591af79";

ALTER TABLE "public"."ecf" DROP CONSTRAINT "FK_8d921278f0ac4518cbbe54faca2";

ALTER TABLE "public"."sequential" DROP CONSTRAINT "FK_4b98fe8f9fcd1982f33f4a6f6f2";

DROP INDEX "public"."IDX_9277a41c2299387b03dfa049a5";

DROP TABLE "public"."payment_method";

DROP INDEX "public"."IDX_d227f10c6269ee341b802dbb58";

DROP TABLE "public"."tax_payer";

DROP TABLE "public"."parameter";

DROP TABLE "public"."itbis";

DROP TABLE "public"."invoice_manual";

DROP INDEX "public"."IDX_10797097cd691cdd05dc71e056";

DROP INDEX "public"."IDX_1f5bb2eabca5922b52c653bcdf";

DROP TABLE "public"."event_log";

DROP TABLE "public"."enterprise_type";

DROP INDEX "public"."UIX_economic_activity_code";

DROP TABLE "public"."economic_activity";

DROP TABLE "public"."ecf_item";

DROP TYPE "public"."ecf_item_billing_indicator_enum";

DROP TYPE "public"."ecf_item_economic_activity_type_enum";

DROP INDEX "public"."IDX_5095046c97f3ee6400e32170fe";

DROP TABLE "public"."ecf";

DROP TYPE "public"."ecf_payment_type_enum";

DROP TYPE "public"."ecf_status_enum";

DROP TYPE "public"."ecf_taxable_amount_indicator_enum";

DROP TABLE "public"."sequential";

DROP INDEX "public"."IDX_a0b8da616a53c0c773e17dfea4";

DROP TABLE "public"."type_tax_receipt";

DROP TABLE "public"."type_of_income";

DROP TYPE "public"."type_of_income_economic_activity_type_enum";

DROP TABLE "public"."cancellation_type";

DROP INDEX "public"."IDX_638479fc29fab932b7ab0aea91";

DROP TABLE "public"."branch";

-- migrations\1698165389793-external_client_invoice_added.ts
ALTER TABLE "public"."external_client_invoice" DROP CONSTRAINT "FK_e0625cbc01a8ce39373d7a30246";

DROP INDEX "public"."IDX_8dab7b6eb32dbd88436d00d05b";

DROP TABLE "public"."external_client_invoice";

-- migrations\1698237663316-ecf_tracer_added.ts
ALTER TABLE "public"."ecf" DROP CONSTRAINT "FK_41dc879351afa0c94b065860c15";

ALTER TABLE "public"."ecf" DROP CONSTRAINT "UQ_41dc879351afa0c94b065860c15";

ALTER TABLE "public"."ecf" DROP COLUMN "tracer_id";

ALTER TABLE "public"."ecf"
            ADD "tracer_id" character varying;

DROP TABLE "public"."ecf_tracer";

ALTER TABLE "public"."ecf"
                RENAME COLUMN "tracer_id" TO "track_id";

-- migrations\1698238453815-entity_email_notification_added.ts
DROP INDEX "public"."IDX_28ff6e5cf6470e2ea0404d094a";

DROP INDEX "public"."IDX_107f3444f959e8f90147698c0b";

DROP TABLE "public"."entity_email_notification";

-- migrations\1698339310253-ecf_external_client_invoice_refactoring.ts
DROP INDEX "public"."IDX_436d4e71bc63da745468c29923";

COMMENT ON COLUMN "external_client_invoice"."operation_mode" IS 'Indica a encf si la operación sera integrada de manera inmediata o por lotes.';

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "operation_mode";

DROP TYPE "public"."external_client_invoice_operation_mode_enum";

COMMENT ON COLUMN "external_client_invoice"."supply_method" IS 'Implica si el sistema manejara el inventario o no. Cuando es "Centralizado" el inventario es manejado por el conector y cuando es "Decentralizado" es manejado por el cliente.';

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "supply_method";

DROP TYPE "public"."external_client_invoice_supply_method_enum";

COMMENT ON COLUMN "external_client_invoice"."num_txn" IS 'Número del Transación';

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "num_txn";

ALTER TABLE "public"."external_client_invoice"
            ADD "receipt_number" character varying NOT NULL;

CREATE UNIQUE INDEX "IDX_8dab7b6eb32dbd88436d00d05b" ON "external_client_invoice" ("external_client", "receipt_number");

-- migrations\1699560568875-added_is_regimen_in_tax_payer.ts
COMMENT ON COLUMN "sequential"."threshold_notified_date" IS 'Fecha de notificación del Umbral mínimo. Se establece a traves de una tarea programable desde el backend';

COMMENT ON COLUMN "tax_payer"."is_special_regime" IS 'Es de un Regimen Especial';

ALTER TABLE "public"."tax_payer" DROP COLUMN "is_special_regime";

-- migrations\1699636869233-num_txn_change_length.ts
DROP INDEX "public"."IDX_436d4e71bc63da745468c29923";

COMMENT ON COLUMN "external_client_invoice"."num_txn" IS 'Número del Transación';

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "num_txn";

ALTER TABLE "public"."external_client_invoice"
            ADD "num_txn" character varying NOT NULL;

CREATE UNIQUE INDEX "IDX_436d4e71bc63da745468c29923" ON "external_client_invoice" ("external_client", "num_txn");

-- migrations\1701781871134-billing_indicator_add_more_values.ts
CREATE TYPE "public"."ecf_item_billing_indicator_enum_old" AS ENUM('0', '1', '4');

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator" DROP DEFAULT;

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator" TYPE "public"."ecf_item_billing_indicator_enum_old" USING "billing_indicator"::"text"::"public"."ecf_item_billing_indicator_enum_old";

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator"
            SET DEFAULT '1';

DROP TYPE "public"."ecf_item_billing_indicator_enum";

ALTER TYPE "public"."ecf_item_billing_indicator_enum_old"
            RENAME TO "ecf_item_billing_indicator_enum";

-- migrations\1701782408421-business_name_change_as_nullable.ts
ALTER TABLE "public"."ecf"
            ALTER COLUMN "business_name"
            SET NOT NULL;

-- migrations\1701813895575-new_sequential_segment_entity.ts
ALTER TABLE "sequential_segment" DROP CONSTRAINT "FK_segment_sequential_id";

DROP TABLE "public"."sequential_segment";

