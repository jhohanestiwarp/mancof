

-- migrations\1000000000000-prepareDb.ts
DROP TYPE IF EXISTS public.type_of_income_economic_activity_type_enum;
    DROP TYPE IF EXISTS public.ecf_status_enum;
    DROP TYPE IF EXISTS public.ecf_payment_type_enum;
    DROP TYPE IF EXISTS public.ecf_taxable_amount_indicator_enum;
    DROP TYPE IF EXISTS public.ecf_item_economic_activity_type_enum;
    DROP TYPE IF EXISTS public.ecf_item_billing_indicator_enum;
    DROP TYPE IF EXISTS public.external_client_enum;
    DROP TYPE IF EXISTS public.external_client_invoice_supply_method_enum;
    DROP TYPE IF EXISTS public.external_client_invoice_operation_mode_enum;

-- migrations\1000000000001-init_database.ts 
CREATE TABLE "public"."branch" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "code" character varying(20) NOT NULL,
                "code_t_24" character varying(20),
                "name" character varying(100) NOT NULL,
                "tag" character varying(100),
                CONSTRAINT "PK_2e39f426e2faefdaa93c5961976" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "branch"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "branch"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "branch"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "branch"."code" IS 'Código de sucursal';
            COMMENT ON COLUMN "branch"."code_t_24" IS 'Código de t24';
            COMMENT ON COLUMN "branch"."name" IS 'Nombre de sucursal';
            COMMENT ON COLUMN "branch"."tag" IS 'Nombre de sucursal personalizado';

CREATE UNIQUE INDEX "IDX_638479fc29fab932b7ab0aea91" ON "branch" ("code");

CREATE TABLE "public"."cancellation_type" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "type" integer NOT NULL,
                "type_tax_receipt_type" text array,
                "detail" character varying NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                CONSTRAINT "UQ_20fd3c009a93d736a27c135adbe" UNIQUE ("type"),
                CONSTRAINT "PK_8e426d54432835abfefd46d76ce" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "cancellation_type"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "cancellation_type"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "cancellation_type"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "cancellation_type"."type" IS 'Código del tipo de anulación';
            COMMENT ON COLUMN "cancellation_type"."type_tax_receipt_type" IS 'Tipos de comprobantes a los cuales está relacionado';
            COMMENT ON COLUMN "cancellation_type"."detail" IS 'Detalle del tipo de anulación';

CREATE TYPE "public"."type_of_income_economic_activity_type_enum" AS ENUM('1', '2');

CREATE TABLE "public"."type_of_income" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "name" character varying NOT NULL,
                "type" character varying NOT NULL,
                "economic_activity_type" "public"."type_of_income_economic_activity_type_enum" NOT NULL DEFAULT '2',
                CONSTRAINT "UQ_687edcaffb595de7987e5e26354" UNIQUE ("name"),
                CONSTRAINT "UQ_2b574be86fd8697c099e424565d" UNIQUE ("type"),
                CONSTRAINT "PK_55cef8c4ae31b43c96ae0b6e240" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "type_of_income"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "type_of_income"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "type_of_income"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "type_of_income"."economic_activity_type" IS 'Identifica si el ítem corresponde a Bien o Servicio';

CREATE TABLE "public"."type_tax_receipt" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "name" character varying(50) NOT NULL,
                "type" numeric(2) NOT NULL,
                CONSTRAINT "PK_10d668495df66e4ea02d473815d" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "type_tax_receipt"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "type_tax_receipt"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "type_tax_receipt"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "type_tax_receipt"."name" IS 'Nombre de los tipos de comprobantes fiscales electrónicos';
            COMMENT ON COLUMN "type_tax_receipt"."type" IS 'Codificacion de los tipo de e-CF';

CREATE UNIQUE INDEX "IDX_a0b8da616a53c0c773e17dfea4" ON "type_tax_receipt" ("type");

CREATE TABLE "public"."sequential" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "min" integer NOT NULL,
                "max" integer NOT NULL,
                "exp_date" date,
                "auth_date" date NOT NULL,
                "threshold_notified_date" TIMESTAMP,
                "type_tax_receipt_id" integer NOT NULL,
                CONSTRAINT "PK_c6430d4087fd81403d3e3776c00" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "sequential"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "sequential"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "sequential"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "sequential"."min" IS 'Secuencia inicial';
            COMMENT ON COLUMN "sequential"."max" IS 'Secuencia final';
            COMMENT ON COLUMN "sequential"."exp_date" IS 'Fecha de expiración (yyyy-MM-dd)';
            COMMENT ON COLUMN "sequential"."auth_date" IS 'Fecha de autorización (yyyy-MM-dd)';
            COMMENT ON COLUMN "sequential"."threshold_notified_date" IS 'Fecha de notificación del Umbral mínimo. Se establece a traves de una tarea programable desde el backend';

CREATE TYPE "public"."ecf_taxable_amount_indicator_enum" AS ENUM('0', '1');

CREATE TYPE "public"."ecf_status_enum" AS ENUM('generated', 'sent-success', 'sent-failed');

CREATE TYPE "public"."ecf_payment_type_enum" AS ENUM('1', '2', '3');

CREATE TABLE "public"."ecf" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "seq" integer NOT NULL,
                "doc_id" character varying(11),
                "issuance_date" date NOT NULL,
                "taxable_amount_indicator" "public"."ecf_taxable_amount_indicator_enum" NOT NULL DEFAULT '1',
                "track_id" character varying,
                "is_active" boolean NOT NULL DEFAULT true,
                "status" "public"."ecf_status_enum" NOT NULL DEFAULT 'generated',
                "payment_method" jsonb,
                "cancellation_type_id" integer,
                "parent_id" integer,
                "business_name" character varying(100) NOT NULL,
                "payment_type" "public"."ecf_payment_type_enum" NOT NULL DEFAULT '1',
                "payment_due_date" date,
                "foreigner_id" character varying(20),
                "sequential_id" integer NOT NULL,
                "type_of_income_id" integer,
                CONSTRAINT "PK_11edb13fbe7c114d593f7147f8e" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "ecf"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "ecf"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "ecf"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "ecf"."seq" IS 'Sequencia asignada';
            COMMENT ON COLUMN "ecf"."doc_id" IS 'Documento del contribuyente (RNC/Cédula)';
            COMMENT ON COLUMN "ecf"."issuance_date" IS 'Fecha de emisión del e-CF';
            COMMENT ON COLUMN "ecf"."taxable_amount_indicator" IS 'Indicador Monto Gravado. Indica si en los item, el precio unitario se encuentra con ITBIS incluido';
            COMMENT ON COLUMN "ecf"."track_id" IS 'TrackId';
            COMMENT ON COLUMN "ecf"."is_active" IS 'Indica que el ecf no ha sido anulado o cancelado por otro comprobante fiscal';
            COMMENT ON COLUMN "ecf"."status" IS 'Estado del comprobante';
            COMMENT ON COLUMN "ecf"."payment_method" IS 'Forma de pago';
            COMMENT ON COLUMN "ecf"."cancellation_type_id" IS 'Id del Tipo de cancelacion';
            COMMENT ON COLUMN "ecf"."parent_id" IS 'Id Padre';
            COMMENT ON COLUMN "ecf"."business_name" IS 'Nombre o Razón Social del comprador/contribuyente';
            COMMENT ON COLUMN "ecf"."payment_type" IS 'Estado del comprobante';
            COMMENT ON COLUMN "ecf"."payment_due_date" IS 'Fecha Límite de Pago';
            COMMENT ON COLUMN "ecf"."foreigner_id" IS 'Identificador Extranjero';

CREATE UNIQUE INDEX "IDX_5095046c97f3ee6400e32170fe" ON "ecf" ("sequential_id", "seq");

CREATE TYPE "public"."ecf_item_economic_activity_type_enum" AS ENUM('1', '2');

CREATE TYPE "public"."ecf_item_billing_indicator_enum" AS ENUM('0', '1', '4');

CREATE TABLE "public"."ecf_item" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "item_name" character varying(80) NOT NULL,
                "quantity" numeric(18, 2) NOT NULL,
                "retained_vat" numeric(16, 3),
                "vat" numeric(2, 2),
                "amount" numeric(20, 4) NOT NULL,
                "economic_activity_type" "public"."ecf_item_economic_activity_type_enum" NOT NULL DEFAULT '2',
                "billing_indicator" "public"."ecf_item_billing_indicator_enum" NOT NULL DEFAULT '1',
                "ecf_id" integer NOT NULL,
                CONSTRAINT "PK_e156bd6440c76ec3e7f6511443d" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "ecf_item"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "ecf_item"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "ecf_item"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "ecf_item"."item_name" IS 'Nombre del producto o servicio';
            COMMENT ON COLUMN "ecf_item"."quantity" IS 'Cantidad del ítem';
            COMMENT ON COLUMN "ecf_item"."retained_vat" IS 'ITBIS retenido';
            COMMENT ON COLUMN "ecf_item"."vat" IS 'ITBIS aplicado, (ej: 0.18)';
            COMMENT ON COLUMN "ecf_item"."amount" IS 'Dato correspondiente al monto del ítem';
            COMMENT ON COLUMN "ecf_item"."economic_activity_type" IS 'Identifica si el ítem corresponde a Bien o Servicio';
            COMMENT ON COLUMN "ecf_item"."billing_indicator" IS 'Indicador de Facturación';

CREATE TABLE "public"."economic_activity" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "code" character varying(4) NOT NULL,
                "description" character varying(150) NOT NULL,
                CONSTRAINT "UQ_b40adc192e985fd1f4975ec702f" UNIQUE ("code"),
                CONSTRAINT "PK_bf93fe2768dbad0d84748d78dbb" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "economic_activity"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "economic_activity"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "economic_activity"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "economic_activity"."code" IS 'Código CIIU de la actividad economica';
            COMMENT ON COLUMN "economic_activity"."description" IS 'Descripción de la actividad económica';

CREATE INDEX "UIX_economic_activity_code" ON "economic_activity" ("code");

CREATE TABLE "public"."enterprise_type" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "description" character varying(250) NOT NULL,
                CONSTRAINT "PK_fa846ffd5ab8791dcb5f309a69b" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "enterprise_type"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "enterprise_type"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "enterprise_type"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "enterprise_type"."description" IS 'Descripción de el tipo de empresa';

CREATE TABLE "public"."event_log" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "entity_name" character varying NOT NULL,
                "record_id" integer NOT NULL,
                "correlation_ids" text array NOT NULL,
                "data" jsonb,
                CONSTRAINT "PK_d8ccd9b5b44828ea378dd37e691" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "event_log"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "event_log"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "event_log"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "event_log"."entity_name" IS 'Nombre de la entidad relacionada a la tabla';
            COMMENT ON COLUMN "event_log"."record_id" IS 'Id de secuencia de la entidad';
            COMMENT ON COLUMN "event_log"."correlation_ids" IS 'Lista de correlations (agrupa las operaciones de un unit of work) en los que ha participado este registro';
            COMMENT ON COLUMN "event_log"."data" IS 'Detalle del Evento (entidad: valores que contenia antes de ser actualizado, correlationId, operation, username: nombre del usuario que efectuó la operación )';

CREATE INDEX "IDX_1f5bb2eabca5922b52c653bcdf" ON "event_log" ("correlation_ids");

CREATE UNIQUE INDEX "IDX_10797097cd691cdd05dc71e056" ON "event_log" ("entity_name", "record_id");

CREATE TABLE "public"."invoice_manual" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "note" character varying(500),
                "status" character varying(20) NOT NULL DEFAULT 'generated',
                "authorized_by" character varying,
                "branch_code" character varying NOT NULL,
                "retention_date" date,
                "ecf_id" integer NOT NULL,
                CONSTRAINT "REL_33295272fe99d16d537944f18f" UNIQUE ("ecf_id"),
                CONSTRAINT "CHK_623a648d8d6bb5d04eefcf4db5" CHECK (status in ('generated', 'draft', 'needApproval')),
                CONSTRAINT "PK_ccbdbe2dd48d92c790cd4e862c9" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "invoice_manual"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "invoice_manual"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "invoice_manual"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "invoice_manual"."note" IS 'Nota';
            COMMENT ON COLUMN "invoice_manual"."status" IS 'Estado (''generated'',''draft'',''needApproval'')';
            COMMENT ON COLUMN "invoice_manual"."authorized_by" IS 'Si issuanceDate.month < now.month necesita la autorización de un superior';
            COMMENT ON COLUMN "invoice_manual"."branch_code" IS 'Sucursal';
            COMMENT ON COLUMN "invoice_manual"."retention_date" IS 'Fecha de retención del e-CF (formato ISO)';

CREATE TABLE "public"."itbis" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "value" numeric(2, 2) NOT NULL,
                "effective_date" character varying NOT NULL,
                CONSTRAINT "UQ_aef9257ba4680180fe675166fbc" UNIQUE ("effective_date"),
                CONSTRAINT "PK_dc643d7582f64bc92154b8fe959" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "itbis"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "itbis"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "itbis"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "itbis"."value" IS 'Valor del ITBIS';
            COMMENT ON COLUMN "itbis"."effective_date" IS 'Fecha de vigencia proporcionada por la DGII (yyyy-MM-dd)';

CREATE TABLE "public"."parameter" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "name" character varying(32) NOT NULL,
                "value" character varying NOT NULL,
                "tag" character varying(20),
                "metadata" jsonb,
                CONSTRAINT "UQ_7d24a2654cda5a97ec8143793d1" UNIQUE ("name"),
                CONSTRAINT "PK_cc5c047040f9c69f0e0d6a844a0" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "parameter"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "parameter"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "parameter"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "parameter"."name" IS 'Nombre del parámetro';
            COMMENT ON COLUMN "parameter"."value" IS 'Valor del parámetro';
            COMMENT ON COLUMN "parameter"."tag" IS 'Permite agrupar y categorizar elementos de información relacionados bajo una etiqueta común.';
            COMMENT ON COLUMN "parameter"."metadata" IS 'Datos adicionales que proporcionan contexto y describen otros datos';

CREATE TABLE "public"."tax_payer" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "document_number" character varying NOT NULL,
                "legal_name" character varying NOT NULL,
                "commercial_name" character varying NOT NULL,
                "enterprise_type_id" integer,
                "is_active" boolean NOT NULL DEFAULT true,
                "economic_activity_id" integer,
                "phone" character varying NOT NULL,
                "city" character varying NOT NULL,
                "district" character varying NOT NULL,
                "post_zone" character varying NOT NULL,
                "urbanization" character varying NOT NULL,
                "number" character varying NOT NULL,
                "apartment" character varying NOT NULL,
                "constitution_date" date NOT NULL,
                "address" character varying NOT NULL,
                CONSTRAINT "UQ_d227f10c6269ee341b802dbb58e" UNIQUE ("document_number"),
                CONSTRAINT "PK_e13351b06b3868bbe95a6fe9aae" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "tax_payer"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "tax_payer"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "tax_payer"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "tax_payer"."document_number" IS 'RNC';
            COMMENT ON COLUMN "tax_payer"."legal_name" IS 'Razón Social';
            COMMENT ON COLUMN "tax_payer"."commercial_name" IS 'Nombre Comercial';
            COMMENT ON COLUMN "tax_payer"."enterprise_type_id" IS 'Tipo de Empresa';
            COMMENT ON COLUMN "tax_payer"."is_active" IS 'Esta activo (Estado)?';
            COMMENT ON COLUMN "tax_payer"."economic_activity_id" IS 'Actividad Economica';
            COMMENT ON COLUMN "tax_payer"."phone" IS 'Telefono';
            COMMENT ON COLUMN "tax_payer"."city" IS 'Ciudad';
            COMMENT ON COLUMN "tax_payer"."district" IS 'Sector o Distrito';
            COMMENT ON COLUMN "tax_payer"."post_zone" IS 'Zona Postal';
            COMMENT ON COLUMN "tax_payer"."urbanization" IS 'Urbanizacion';
            COMMENT ON COLUMN "tax_payer"."number" IS 'Numero';
            COMMENT ON COLUMN "tax_payer"."apartment" IS 'Apartamento';
            COMMENT ON COLUMN "tax_payer"."constitution_date" IS 'Fecha de Constitución (yyyy-MM-dd)';
            COMMENT ON COLUMN "tax_payer"."address" IS 'Dirección';

CREATE INDEX "IDX_d227f10c6269ee341b802dbb58" ON "tax_payer" ("document_number");

CREATE TABLE "public"."payment_method" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "name" character varying(50) NOT NULL,
                "code" integer NOT NULL,
                CONSTRAINT "PK_7744c2b2dd932c9cf42f2b9bc3a" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "payment_method"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "payment_method"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "payment_method"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "payment_method"."name" IS 'Nombre de la forma de Pago';
            COMMENT ON COLUMN "payment_method"."code" IS 'Codificación de la forma de pago establecida por la DGII';

CREATE UNIQUE INDEX "IDX_9277a41c2299387b03dfa049a5" ON "payment_method" ("code");

ALTER TABLE "public"."sequential"
            ADD CONSTRAINT "FK_4b98fe8f9fcd1982f33f4a6f6f2" FOREIGN KEY ("type_tax_receipt_id") REFERENCES "type_tax_receipt"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "FK_8d921278f0ac4518cbbe54faca2" FOREIGN KEY ("sequential_id") REFERENCES "sequential"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "FK_180469d1dfb5254e632e591af79" FOREIGN KEY ("cancellation_type_id") REFERENCES "cancellation_type"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "FK_ecf_children_parent" FOREIGN KEY ("parent_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "FK_56087e9e609c3c7d37d0f3f2f35" FOREIGN KEY ("type_of_income_id") REFERENCES "type_of_income"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."ecf_item"
            ADD CONSTRAINT "FK_f5c8dfcc3aa44666a65b1ac5616" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."invoice_manual"
            ADD CONSTRAINT "FK_33295272fe99d16d537944f18f5" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."tax_payer"
            ADD CONSTRAINT "FK_989b165c3930b8580b2be66e4e0" FOREIGN KEY ("enterprise_type_id") REFERENCES "enterprise_type"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "public"."tax_payer"
            ADD CONSTRAINT "FK_6100e234a774e95a89c1680b709" FOREIGN KEY ("economic_activity_id") REFERENCES "economic_activity"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- migrations\1698165389793-external_client_invoice_added.ts
CREATE TABLE "public"."external_client_invoice" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "external_client" text NOT NULL,
                "receipt_number" character varying NOT NULL,
                "ecf_id" integer NOT NULL,
                CONSTRAINT "REL_e0625cbc01a8ce39373d7a3024" UNIQUE ("ecf_id"),
                CONSTRAINT "PK_9655f592e285aadae01bded70d9" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "external_client_invoice"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "external_client_invoice"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "external_client_invoice"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "external_client_invoice"."external_client" IS 'Cliente externo que solicita la factura';
            COMMENT ON COLUMN "external_client_invoice"."receipt_number" IS 'Numero del recibo';

CREATE UNIQUE INDEX "IDX_8dab7b6eb32dbd88436d00d05b" ON "external_client_invoice" ("external_client", "receipt_number");

ALTER TABLE "public"."external_client_invoice"
            ADD CONSTRAINT "FK_e0625cbc01a8ce39373d7a30246" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- migrations\1698237663316-ecf_tracer_added.ts
ALTER TABLE "public"."ecf"
                RENAME COLUMN "track_id" TO "tracer_id";

CREATE TABLE "public"."ecf_tracer" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "secure_code_ecf" character varying NOT NULL,
                "signature_date" character varying NOT NULL,
                "track_id" character varying,
                "xml" character varying,
                "meta" jsonb,
                CONSTRAINT "UQ_b38c9185496513eeab143e10e5d" UNIQUE ("secure_code_ecf"),
                CONSTRAINT "PK_41dc879351afa0c94b065860c15" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "ecf_tracer"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "ecf_tracer"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "ecf_tracer"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "ecf_tracer"."secure_code_ecf" IS 'Código Seguridad';
            COMMENT ON COLUMN "ecf_tracer"."signature_date" IS 'Fecha en que ha sido firmado el xml';
            COMMENT ON COLUMN "ecf_tracer"."track_id" IS 'TrackId es un código que permite consultar el estado del ecf en la plataforma de la DGII';
            COMMENT ON COLUMN "ecf_tracer"."xml" IS 'Xml que ha sido enviado';
            COMMENT ON COLUMN "ecf_tracer"."meta" IS 'Otras informaciones a guardar (información de errores por ejemplo)';

ALTER TABLE "public"."ecf" DROP COLUMN "tracer_id";

ALTER TABLE "public"."ecf"
            ADD "tracer_id" integer;

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "UQ_41dc879351afa0c94b065860c15" UNIQUE ("tracer_id");

ALTER TABLE "public"."ecf"
            ADD CONSTRAINT "FK_41dc879351afa0c94b065860c15" FOREIGN KEY ("tracer_id") REFERENCES "ecf_tracer"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- migrations\1698238453815-entity_email_notification_added.ts
CREATE TABLE "public"."entity_email_notification" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "entity_name" character varying NOT NULL,
                "record_id" integer NOT NULL,
                "name" character varying NOT NULL,
                "status" text NOT NULL,
                "meta" jsonb,
                CONSTRAINT "PK_ca052b8aca3b3bc54b926317c5c" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "entity_email_notification"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "entity_email_notification"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "entity_email_notification"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "entity_email_notification"."entity_name" IS 'Nombre de la entidad relacionada a la tabla';
            COMMENT ON COLUMN "entity_email_notification"."record_id" IS 'Id de secuencia de la entidad';
            COMMENT ON COLUMN "entity_email_notification"."name" IS 'Nombre que se le dará a la notificación (podría ser el perfile configurado o cualqiera que se ajuste a las necesidades)';
            COMMENT ON COLUMN "entity_email_notification"."status" IS 'El estado puede variar dependiendo de las necesidades';
            COMMENT ON COLUMN "entity_email_notification"."meta" IS 'La metadata es información complementaria';

CREATE INDEX "IDX_107f3444f959e8f90147698c0b" ON "entity_email_notification" ("status");

CREATE UNIQUE INDEX "IDX_28ff6e5cf6470e2ea0404d094a" ON "entity_email_notification" ("entity_name", "record_id");

-- migrations\1698339310253-ecf_external_client_invoice_refactoring.ts
DROP INDEX "public"."IDX_8dab7b6eb32dbd88436d00d05b";

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "receipt_number";

ALTER TABLE "public"."external_client_invoice"
            ADD "num_txn" character varying NOT NULL;

COMMENT ON COLUMN "external_client_invoice"."num_txn" IS 'Número del Transación';

CREATE TYPE "public"."external_client_invoice_supply_method_enum" AS ENUM('01', '02');

ALTER TABLE "public"."external_client_invoice"
            ADD "supply_method" "public"."external_client_invoice_supply_method_enum" NOT NULL;

COMMENT ON COLUMN "external_client_invoice"."supply_method" IS 'Implica si el sistema manejara el inventario o no. Cuando es "Centralizado" el inventario es manejado por el conector y cuando es "Decentralizado" es manejado por el cliente.';

CREATE TYPE "public"."external_client_invoice_operation_mode_enum" AS ENUM('IMMED', 'BATCH');

ALTER TABLE "public"."external_client_invoice"
            ADD "operation_mode" "public"."external_client_invoice_operation_mode_enum" NOT NULL;

COMMENT ON COLUMN "external_client_invoice"."operation_mode" IS 'Indica a encf si la operación sera integrada de manera inmediata o por lotes.';

CREATE UNIQUE INDEX "IDX_436d4e71bc63da745468c29923" ON "external_client_invoice" ("external_client", "num_txn");

-- migrations\1699560568875-added_is_regimen_in_tax_payer.ts
ALTER TABLE "public"."tax_payer"
            ADD "is_special_regime" boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN "tax_payer"."is_special_regime" IS 'Es de un Regimen Especial';

COMMENT ON COLUMN "sequential"."threshold_notified_date" IS 'Fecha de notificación del Umbral mínimo. Se establece a través de una tarea programable desde el backend';

-- migrations\1699636869233-num_txn_change_length.ts
DROP INDEX "public"."IDX_436d4e71bc63da745468c29923";

ALTER TABLE "public"."external_client_invoice" DROP COLUMN "num_txn";

ALTER TABLE "public"."external_client_invoice"
            ADD "num_txn" character varying(50) NOT NULL;

COMMENT ON COLUMN "external_client_invoice"."num_txn" IS 'Número del Transación';

CREATE UNIQUE INDEX "IDX_436d4e71bc63da745468c29923" ON "external_client_invoice" ("external_client", "num_txn");

-- migrations\1701781871134-billing_indicator_add_more_values.ts
ALTER TYPE "public"."ecf_item_billing_indicator_enum"
            RENAME TO "ecf_item_billing_indicator_enum_old";

CREATE TYPE "public"."ecf_item_billing_indicator_enum" AS ENUM('0', '1', '2', '3', '4');

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator" DROP DEFAULT;

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator" TYPE "public"."ecf_item_billing_indicator_enum" USING "billing_indicator"::"text"::"public"."ecf_item_billing_indicator_enum";

ALTER TABLE "public"."ecf_item"
            ALTER COLUMN "billing_indicator"
            SET DEFAULT '1';

DROP TYPE "public"."ecf_item_billing_indicator_enum_old";

-- migrations\1701782408421-business_name_change_as_nullable.ts
ALTER TABLE "public"."ecf"
            ALTER COLUMN "business_name" DROP NOT NULL;

-- migrations\1701813895575-new_sequential_segment_entity.ts
CREATE TABLE "public"."sequential_segment" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "system_client" character varying(50) NOT NULL,
                "start_value" bigint NOT NULL,
                "end_value" bigint NOT NULL,
                "sequential_id" integer,
                CONSTRAINT "PK_25e4f3e9ca1dd30d6ed2e86cbf1" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "sequential_segment"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "sequential_segment"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "sequential_segment"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "sequential_segment"."system_client" IS 'Sistema cliente que reservó el segmento';
            COMMENT ON COLUMN "sequential_segment"."start_value" IS 'Número inicial del segmento';
            COMMENT ON COLUMN "sequential_segment"."end_value" IS 'Número final del segmento';

ALTER TABLE "public"."sequential_segment"
            ADD CONSTRAINT "FK_segment_sequential_id" FOREIGN KEY ("sequential_id") REFERENCES "sequential"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- migrations\1693387107681-manually_vw_ecf_list_added.ts


-- migrations\1000000000000-seed_branch.ts
insert into "public"."branch" ("code", "code_t_24", "deleted_at", "id", "name", "processed_at", "processed_by", "tag")
    values ('001', '20301017999', DEFAULT, DEFAULT, 'OFICINA PRINCIPAL', DEFAULT, 'system', DEFAULT)
    ON CONFLICT (code) DO NOTHING;

-- migrations\1000000000000-seed_cancellation_type.ts
insert into "public"."cancellation_type" ("deleted_at", "detail", "id", "is_active", "processed_at", "processed_by", "type", "type_tax_receipt_type")
    values
    (NULL, 'Anulación total', DEFAULT, true, '2023-09-29 13:19:18.214502', 'system', 1, ARRAY['34']),
    (NULL, 'Corrección montos', DEFAULT, true, '2023-09-29 13:19:18.214502', 'system', 2, ARRAY['34']),
    (NULL, 'Corrección texto', DEFAULT, true, '2023-09-29 13:19:18.214502', 'system', 3, ARRAY['34']),
    (NULL, 'Reemplazo NCF emitido en contingencia', DEFAULT, true, '2023-09-29 13:19:18.214502', 'system', 4, DEFAULT),
    (NULL, ' Referenciar Factura de Consumo Electrónica', DEFAULT, true, '2023-09-29 13:19:18.214502', 'system', 5, ARRAY['31'])
    ON CONFLICT (type) DO NOTHING;

-- migrations\1000000000000-seed_itbis.ts
INSERT    INTO "public"."itbis" ("processed_by", "processed_at", "deleted_at", "value", "effective_date")
    VALUES    ('system', DEFAULT, DEFAULT, 0.18, '2021-01-01'),
              ('system', DEFAULT, DEFAULT, 0.16, '2013-01-01')
              ON CONFLICT (effective_date) DO NOTHING;

-- migrations\1000000000000-seed_payment_method.ts
INSERT INTO public.payment_method (processed_by,code,"name") VALUES
    ('system',1,'Efectivo'),
    ('system',2,'Cheque/Transferencia/Depósito'),
    ('system',3,'Tarjeta de Débito/Crédito'),
    ('system',4,'Venta a Crédito'),
    ('system',5,'Bonos o Certificados de regalo'),
    ('system',6,'Permuta'),
    ('system',7,'Nota de crédito'),
    ('system',8,'Otras Formas de pago')
    ON CONFLICT (code) DO NOTHING;

-- migrations\1000000000000-seed_type_of_income.ts
INSERT    INTO "public"."type_of_income" ("id", "economic_activity_type","type", "processed_by", "processed_at", "deleted_at", "name")
    VALUES    (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '01', 'system', DEFAULT, DEFAULT, 'Ingreso por Operaciones (No financieras)'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '02', 'system', DEFAULT, DEFAULT, 'Ingresos Financieros'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '03', 'system', DEFAULT, DEFAULT, 'Ingresos Extraordinarios'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '04', 'system', DEFAULT, DEFAULT, 'Ingresos por Arrendamientos'),
              (DEFAULT, '1'::type_of_income_economic_activity_type_enum, '05', 'system', DEFAULT, DEFAULT, 'Ingresos por Venta de Activo Depreciable'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '06', 'system', DEFAULT, DEFAULT, 'Otros Ingresos')
              ON CONFLICT (type) DO NOTHING;

-- migrations\1000000000000-seed_type_of_parameter.ts
insert into
      "public"."parameter" (
          "deleted_at",
          "id",
          "metadata",
          "name",
          "processed_at",
          "processed_by",
          "tag",
          "value"
      )
      values (
              DEFAULT,
              DEFAULT,
              '{"min": "10", "max": "90"}',
              'SEQUENTIAL_THRESHOLD',
              DEFAULT,
              'system',
              DEFAULT,
              '.90'
       )
       ON CONFLICT (name) DO NOTHING;

-- migrations\1000000000000-seed_type_tax_receipt.ts
INSERT INTO
    public.type_tax_receipt (type, name, processed_by)
    VALUES
      (31,'Factura de Crédito Fiscal Electrónica','system'),
      (32, 'Factura de Consumo Electrónica', 'system'),
      (33, 'Nota de Débito Electrónica', 'system'),
      (34, 'Nota de Crédito Electrónica', 'system'),
      (41, 'Compras Electrónico', 'system'),
      (43, 'Gastos Menores Electrónico', 'system'),
      (44, 'Regímenes Especiales Electrónico', 'system'),
      (45, 'Gubernamental Electrónico', 'system'),
      (46, 'Comprobante de Exportaciones Electrónico', 'system'),
      (47, 'Comprobante para Pagos al Exterior Electrónico', 'system')
      ON CONFLICT (type) DO NOTHING;

