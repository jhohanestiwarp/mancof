ALTER TABLE "public"."branch"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."cancellation_type"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."cf"
            ALTER COLUMN "id_ncf" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "tipo_identificacion" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "identificacion" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "nombre" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "descripcion_tipo_comprobante" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "itbis" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "numero_comprobante" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "importe_comprobante" DROP NOT NULL;

ALTER TABLE "public"."cf"
            ALTER COLUMN "periodo" DROP NOT NULL;

ALTER TABLE "public"."type_of_income"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."type_tax_receipt"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."sequential"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."ecf_tracer"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."ecf"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."economic_activity"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."enterprise_type"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."entity_email_notification"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."event_log"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."external_client_invoice"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."invoice_manual"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."itbis"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."master_data_tc"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."parameter"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."payment_method"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."sequential_cancellation"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."sequential_segment"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

ALTER TABLE "public"."tax_payer"
            ALTER COLUMN "processed_by"
            SET DEFAULT 'system';

CREATE INDEX "IDX_9307c3b44191b7d0a51a1f9f16" ON "public"."cf" ("identificacion", "fecha_documento");