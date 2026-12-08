import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1703430241497 implements MigrationInterface {
    name = 'Init1703430241497'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "batch" (
                "id" SERIAL NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "metadata" jsonb,
                "name" character varying(100) NOT NULL,
                "status" character varying(20) NOT NULL DEFAULT 'pending',
                CONSTRAINT "PK_57da3b830b57bec1fd329dcaf43" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "batch"."created_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "batch"."metadata" IS 'Datos adicionales que proporcionan contexto y describen otros datos';
            COMMENT ON COLUMN "batch"."name" IS 'Identificacion del Lote';
            COMMENT ON COLUMN "batch"."status" IS 'Estado del lote'
        `);
        await queryRunner.query(`
            CREATE TABLE "batch_data" (
                "id" SERIAL NOT NULL,
                "master_data_tc_id" integer,
                "num_txn" character varying(50) NOT NULL,
                "ecf" jsonb NOT NULL,
                "response" jsonb,
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "status" character varying(20) NOT NULL DEFAULT 'pending',
                "batch_id" integer NOT NULL,
                CONSTRAINT "PK_0b21bdb5c05ab721a8d0e487906" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "batch_data"."master_data_tc_id" IS 'Registro de master_data_tc';
            COMMENT ON COLUMN "batch_data"."num_txn" IS 'Codigo de transaccion';
            COMMENT ON COLUMN "batch_data"."ecf" IS 'Ecf a procesar';
            COMMENT ON COLUMN "batch_data"."response" IS 'Respuesta de la DGII';
            COMMENT ON COLUMN "batch_data"."updated_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "batch_data"."status" IS 'Estado del registro'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_0ed8cc4f4146844c656af6106c" ON "batch_data" ("master_data_tc_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e5610e8840e7013488421e27e5" ON "batch_data" ("num_txn")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_018450f0d7cd827df86f42002c" ON "batch_data" ("status")
        `);
        await queryRunner.query(`
            CREATE TABLE "branch" (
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
            COMMENT ON COLUMN "branch"."tag" IS 'Nombre de sucursal personalizado'
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_638479fc29fab932b7ab0aea91" ON "branch" ("code")
        `);
        await queryRunner.query(`
            CREATE TABLE "cancellation_type" (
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
            COMMENT ON COLUMN "cancellation_type"."detail" IS 'Detalle del tipo de anulación'
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."type_of_income_economic_activity_type_enum" AS ENUM('1', '2')
        `);
        await queryRunner.query(`
            CREATE TABLE "type_of_income" (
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
            COMMENT ON COLUMN "type_of_income"."economic_activity_type" IS 'Identifica si el ítem corresponde a Bien o Servicio'
        `);
        await queryRunner.query(`
            CREATE TABLE "type_tax_receipt" (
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
            COMMENT ON COLUMN "type_tax_receipt"."type" IS 'Codificacion de los tipo de e-CF'
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_a0b8da616a53c0c773e17dfea4" ON "type_tax_receipt" ("type")
        `);
        await queryRunner.query(`
            CREATE TABLE "sequential" (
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
            COMMENT ON COLUMN "sequential"."threshold_notified_date" IS 'Fecha de notificación del Umbral mínimo. Se establece a través de una tarea programable desde el backend'
        `);
        await queryRunner.query(`
            CREATE TABLE "ecf_tracer" (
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
            COMMENT ON COLUMN "ecf_tracer"."meta" IS 'Otras informaciones a guardar (información de errores por ejemplo)'
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."ecf_taxable_amount_indicator_enum" AS ENUM('0', '1')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."ecf_status_enum" AS ENUM('generated', 'sent-success', 'sent-failed')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."ecf_payment_type_enum" AS ENUM('1', '2', '3')
        `);
        await queryRunner.query(`
            CREATE TABLE "ecf" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "seq" integer NOT NULL,
                "doc_id" character varying(11),
                "issuance_date" date NOT NULL,
                "taxable_amount_indicator" "public"."ecf_taxable_amount_indicator_enum" NOT NULL DEFAULT '1',
                "is_active" boolean NOT NULL DEFAULT true,
                "status" "public"."ecf_status_enum" NOT NULL DEFAULT 'generated',
                "payment_method" jsonb,
                "cancellation_type_id" integer,
                "parent_id" integer,
                "business_name" character varying(100),
                "payment_type" "public"."ecf_payment_type_enum" NOT NULL DEFAULT '1',
                "payment_due_date" date,
                "foreigner_id" character varying(20),
                "type_tax_receipt_id" integer NOT NULL,
                "sequential_id" integer,
                "type_of_income_id" integer,
                "tracer_id" integer,
                CONSTRAINT "REL_41dc879351afa0c94b065860c1" UNIQUE ("tracer_id"),
                CONSTRAINT "PK_11edb13fbe7c114d593f7147f8e" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "ecf"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "ecf"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "ecf"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "ecf"."seq" IS 'Sequencia asignada';
            COMMENT ON COLUMN "ecf"."doc_id" IS 'Documento del contribuyente (RNC/Cédula)';
            COMMENT ON COLUMN "ecf"."issuance_date" IS 'Fecha de emisión del e-CF';
            COMMENT ON COLUMN "ecf"."taxable_amount_indicator" IS 'Indicador Monto Gravado. Indica si en los item, el precio unitario se encuentra con ITBIS incluido';
            COMMENT ON COLUMN "ecf"."is_active" IS 'Indica que el ecf no ha sido anulado o cancelado por otro comprobante fiscal';
            COMMENT ON COLUMN "ecf"."status" IS 'Estado del comprobante';
            COMMENT ON COLUMN "ecf"."payment_method" IS 'Forma de pago';
            COMMENT ON COLUMN "ecf"."cancellation_type_id" IS 'Id del Tipo de cancelacion';
            COMMENT ON COLUMN "ecf"."parent_id" IS 'Id Padre';
            COMMENT ON COLUMN "ecf"."business_name" IS 'Nombre o Razón Social del comprador/contribuyente';
            COMMENT ON COLUMN "ecf"."payment_type" IS 'Estado del comprobante';
            COMMENT ON COLUMN "ecf"."payment_due_date" IS 'Fecha Límite de Pago';
            COMMENT ON COLUMN "ecf"."foreigner_id" IS 'Identificador Extranjero'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6741ae2f25fb2bc5e24ccd12d9" ON "ecf" ("type_tax_receipt_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_5095046c97f3ee6400e32170fe" ON "ecf" ("sequential_id", "seq")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."ecf_item_economic_activity_type_enum" AS ENUM('1', '2')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."ecf_item_billing_indicator_enum" AS ENUM('0', '1', '2', '3', '4')
        `);
        await queryRunner.query(`
            CREATE TABLE "ecf_item" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "item_name" character varying(80) NOT NULL,
                "quantity" numeric(18, 2) NOT NULL,
                "retained_vat" numeric(16, 3),
                "vat" numeric(2, 2),
                "retained_isr" numeric(16, 2),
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
            COMMENT ON COLUMN "ecf_item"."retained_isr" IS 'ISR retenido';
            COMMENT ON COLUMN "ecf_item"."amount" IS 'Dato correspondiente al monto del ítem';
            COMMENT ON COLUMN "ecf_item"."economic_activity_type" IS 'Identifica si el ítem corresponde a Bien o Servicio';
            COMMENT ON COLUMN "ecf_item"."billing_indicator" IS 'Indicador de Facturación'
        `);
        await queryRunner.query(`
            CREATE TABLE "economic_activity" (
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
            COMMENT ON COLUMN "economic_activity"."description" IS 'Descripción de la actividad económica'
        `);
        await queryRunner.query(`
            CREATE INDEX "UIX_economic_activity_code" ON "economic_activity" ("code")
        `);
        await queryRunner.query(`
            CREATE TABLE "enterprise_type" (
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
            COMMENT ON COLUMN "enterprise_type"."description" IS 'Descripción de el tipo de empresa'
        `);
        await queryRunner.query(`
            CREATE TABLE "entity_email_notification" (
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
            COMMENT ON COLUMN "entity_email_notification"."meta" IS 'La metadata es información complementaria'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_107f3444f959e8f90147698c0b" ON "entity_email_notification" ("status")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_28ff6e5cf6470e2ea0404d094a" ON "entity_email_notification" ("entity_name", "record_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "event_log" (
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
            COMMENT ON COLUMN "event_log"."data" IS 'Detalle del Evento (entidad: valores que contenia antes de ser actualizado, correlationId, operation, username: nombre del usuario que efectuó la operación )'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_1f5bb2eabca5922b52c653bcdf" ON "event_log" ("correlation_ids")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_10797097cd691cdd05dc71e056" ON "event_log" ("entity_name", "record_id")
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."external_client_invoice_supply_method_enum" AS ENUM('01', '02')
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."external_client_invoice_operation_mode_enum" AS ENUM('IMMED', 'BATCH')
        `);
        await queryRunner.query(`
            CREATE TABLE "external_client_invoice" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "external_client" text NOT NULL,
                "num_txn" character varying(50) NOT NULL,
                "supply_method" "public"."external_client_invoice_supply_method_enum" NOT NULL,
                "operation_mode" "public"."external_client_invoice_operation_mode_enum" NOT NULL,
                "ecf_id" integer NOT NULL,
                CONSTRAINT "REL_e0625cbc01a8ce39373d7a3024" UNIQUE ("ecf_id"),
                CONSTRAINT "PK_9655f592e285aadae01bded70d9" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "external_client_invoice"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "external_client_invoice"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "external_client_invoice"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "external_client_invoice"."external_client" IS 'Cliente externo que solicita la factura';
            COMMENT ON COLUMN "external_client_invoice"."num_txn" IS 'Número del Transación';
            COMMENT ON COLUMN "external_client_invoice"."supply_method" IS 'Implica si el sistema manejara el inventario o no. Cuando es "Centralizado" el inventario es manejado por el conector y cuando es "Decentralizado" es manejado por el cliente.';
            COMMENT ON COLUMN "external_client_invoice"."operation_mode" IS 'Indica a encf si la operación sera integrada de manera inmediata o por lotes.'
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_436d4e71bc63da745468c29923" ON "external_client_invoice" ("external_client", "num_txn")
        `);
        await queryRunner.query(`
            CREATE TABLE "invoice_manual" (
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
            COMMENT ON COLUMN "invoice_manual"."retention_date" IS 'Fecha de retención del e-CF (formato ISO)'
        `);
        await queryRunner.query(`
            CREATE TABLE "itbis" (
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
            COMMENT ON COLUMN "itbis"."effective_date" IS 'Fecha de vigencia proporcionada por la DGII (yyyy-MM-dd)'
        `);
        await queryRunner.query(`
            CREATE TABLE "master_data_tc" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "encf_id" integer,
                "due_date" date NOT NULL,
                "account_number" character varying(19) NOT NULL,
                "client_code" character varying(19) NOT NULL,
                "exchange" numeric(13, 8) NOT NULL,
                "transaction_type" integer NOT NULL,
                "income_type" integer NOT NULL,
                "description" character varying(200) NOT NULL,
                "amount" numeric(18, 2) NOT NULL,
                "identification" character varying(19) NOT NULL,
                "identification_type" integer NOT NULL,
                "client_name" character varying(200) NOT NULL,
                "status" character varying(20) NOT NULL DEFAULT 'loading',
                CONSTRAINT "PK_efce55d7317c06bce06b81eb14b" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "master_data_tc"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "master_data_tc"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "master_data_tc"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "master_data_tc"."encf_id" IS 'Id del ecf';
            COMMENT ON COLUMN "master_data_tc"."due_date" IS 'Fecha de corte';
            COMMENT ON COLUMN "master_data_tc"."account_number" IS 'Número de cuenta';
            COMMENT ON COLUMN "master_data_tc"."client_code" IS 'Códico del cliente';
            COMMENT ON COLUMN "master_data_tc"."exchange" IS 'Tasa';
            COMMENT ON COLUMN "master_data_tc"."transaction_type" IS 'Tipo de transacción';
            COMMENT ON COLUMN "master_data_tc"."income_type" IS 'Tipo de ingreso';
            COMMENT ON COLUMN "master_data_tc"."description" IS 'Descripción';
            COMMENT ON COLUMN "master_data_tc"."amount" IS 'Tasa';
            COMMENT ON COLUMN "master_data_tc"."identification" IS 'Identificación';
            COMMENT ON COLUMN "master_data_tc"."identification_type" IS 'Tipo de identificación';
            COMMENT ON COLUMN "master_data_tc"."client_name" IS 'Identificación';
            COMMENT ON COLUMN "master_data_tc"."status" IS 'Identificación'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_98160f6fdd8386750532c2c51e" ON "master_data_tc" ("encf_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d65a54dbcb05350dd0e4c746c7" ON "master_data_tc" ("status")
        `);
        await queryRunner.query(`
            CREATE TABLE "parameter" (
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
            COMMENT ON COLUMN "parameter"."metadata" IS 'Datos adicionales que proporcionan contexto y describen otros datos'
        `);
        await queryRunner.query(`
            CREATE TABLE "payment_method" (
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
            COMMENT ON COLUMN "payment_method"."code" IS 'Codificación de la forma de pago establecida por la DGII'
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_9277a41c2299387b03dfa049a5" ON "payment_method" ("code")
        `);
        await queryRunner.query(`
            CREATE TABLE "sequential_cancellation" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "type_tax_receipt_id" integer NOT NULL,
                "start_seq" bigint NOT NULL,
                "end_seq" bigint NOT NULL,
                "ecf_tracer_id" integer,
                "comment" text,
                CONSTRAINT "PK_6596e9686e8731e960db77f480a" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "sequential_cancellation"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "sequential_cancellation"."processed_at" IS 'Fecha en que el registro fue afectado';
            COMMENT ON COLUMN "sequential_cancellation"."deleted_at" IS 'Fecha de eliminación del registro';
            COMMENT ON COLUMN "sequential_cancellation"."type_tax_receipt_id" IS 'Id del tipo de factura';
            COMMENT ON COLUMN "sequential_cancellation"."start_seq" IS 'Número inicial del segmento';
            COMMENT ON COLUMN "sequential_cancellation"."end_seq" IS 'Número final del segmento';
            COMMENT ON COLUMN "sequential_cancellation"."ecf_tracer_id" IS 'Id del registro padre en ecf_tracer';
            COMMENT ON COLUMN "sequential_cancellation"."comment" IS 'Comentarios del usuario sobre la anulación'
        `);
        await queryRunner.query(`
            CREATE TABLE "sequential_segment" (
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
            COMMENT ON COLUMN "sequential_segment"."end_value" IS 'Número final del segmento'
        `);
        await queryRunner.query(`
            CREATE TABLE "tax_payer" (
                "id" SERIAL NOT NULL,
                "processed_by" character varying NOT NULL,
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "document_number" character varying NOT NULL,
                "legal_name" character varying NOT NULL,
                "commercial_name" character varying NOT NULL,
                "enterprise_type_id" integer,
                "is_active" boolean NOT NULL DEFAULT true,
                "is_special_regime" boolean NOT NULL DEFAULT false,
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
            COMMENT ON COLUMN "tax_payer"."is_special_regime" IS 'Es de un Regimen Especial';
            COMMENT ON COLUMN "tax_payer"."economic_activity_id" IS 'Actividad Economica';
            COMMENT ON COLUMN "tax_payer"."phone" IS 'Telefono';
            COMMENT ON COLUMN "tax_payer"."city" IS 'Ciudad';
            COMMENT ON COLUMN "tax_payer"."district" IS 'Sector o Distrito';
            COMMENT ON COLUMN "tax_payer"."post_zone" IS 'Zona Postal';
            COMMENT ON COLUMN "tax_payer"."urbanization" IS 'Urbanizacion';
            COMMENT ON COLUMN "tax_payer"."number" IS 'Numero';
            COMMENT ON COLUMN "tax_payer"."apartment" IS 'Apartamento';
            COMMENT ON COLUMN "tax_payer"."constitution_date" IS 'Fecha de Constitución (yyyy-MM-dd)';
            COMMENT ON COLUMN "tax_payer"."address" IS 'Dirección'
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d227f10c6269ee341b802dbb58" ON "tax_payer" ("document_number")
        `);
        await queryRunner.query(`
            ALTER TABLE "batch_data"
            ADD CONSTRAINT "FK_b63b78d6e8155f6783790e93e66" FOREIGN KEY ("batch_id") REFERENCES "batch"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential"
            ADD CONSTRAINT "FK_4b98fe8f9fcd1982f33f4a6f6f2" FOREIGN KEY ("type_tax_receipt_id") REFERENCES "type_tax_receipt"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_6741ae2f25fb2bc5e24ccd12d9f" FOREIGN KEY ("type_tax_receipt_id") REFERENCES "type_tax_receipt"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_8d921278f0ac4518cbbe54faca2" FOREIGN KEY ("sequential_id") REFERENCES "sequential"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_180469d1dfb5254e632e591af79" FOREIGN KEY ("cancellation_type_id") REFERENCES "cancellation_type"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_ecf_children_parent" FOREIGN KEY ("parent_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_56087e9e609c3c7d37d0f3f2f35" FOREIGN KEY ("type_of_income_id") REFERENCES "type_of_income"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf"
            ADD CONSTRAINT "FK_41dc879351afa0c94b065860c15" FOREIGN KEY ("tracer_id") REFERENCES "ecf_tracer"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_item"
            ADD CONSTRAINT "FK_f5c8dfcc3aa44666a65b1ac5616" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "external_client_invoice"
            ADD CONSTRAINT "FK_e0625cbc01a8ce39373d7a30246" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_manual"
            ADD CONSTRAINT "FK_33295272fe99d16d537944f18f5" FOREIGN KEY ("ecf_id") REFERENCES "ecf"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation"
            ADD CONSTRAINT "FK_sequentialcancellation_typetaxreceipt" FOREIGN KEY ("type_tax_receipt_id") REFERENCES "type_tax_receipt"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation"
            ADD CONSTRAINT "FK_sequentialcancellation_ecftracer" FOREIGN KEY ("ecf_tracer_id") REFERENCES "ecf_tracer"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_segment"
            ADD CONSTRAINT "FK_segment_sequential_id" FOREIGN KEY ("sequential_id") REFERENCES "sequential"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "tax_payer"
            ADD CONSTRAINT "FK_989b165c3930b8580b2be66e4e0" FOREIGN KEY ("enterprise_type_id") REFERENCES "enterprise_type"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "tax_payer"
            ADD CONSTRAINT "FK_6100e234a774e95a89c1680b709" FOREIGN KEY ("economic_activity_id") REFERENCES "economic_activity"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "tax_payer" DROP CONSTRAINT "FK_6100e234a774e95a89c1680b709"
        `);
        await queryRunner.query(`
            ALTER TABLE "tax_payer" DROP CONSTRAINT "FK_989b165c3930b8580b2be66e4e0"
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_segment" DROP CONSTRAINT "FK_segment_sequential_id"
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation" DROP CONSTRAINT "FK_sequentialcancellation_ecftracer"
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential_cancellation" DROP CONSTRAINT "FK_sequentialcancellation_typetaxreceipt"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_manual" DROP CONSTRAINT "FK_33295272fe99d16d537944f18f5"
        `);
        await queryRunner.query(`
            ALTER TABLE "external_client_invoice" DROP CONSTRAINT "FK_e0625cbc01a8ce39373d7a30246"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf_item" DROP CONSTRAINT "FK_f5c8dfcc3aa44666a65b1ac5616"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_41dc879351afa0c94b065860c15"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_56087e9e609c3c7d37d0f3f2f35"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_ecf_children_parent"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_180469d1dfb5254e632e591af79"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_8d921278f0ac4518cbbe54faca2"
        `);
        await queryRunner.query(`
            ALTER TABLE "ecf" DROP CONSTRAINT "FK_6741ae2f25fb2bc5e24ccd12d9f"
        `);
        await queryRunner.query(`
            ALTER TABLE "sequential" DROP CONSTRAINT "FK_4b98fe8f9fcd1982f33f4a6f6f2"
        `);
        await queryRunner.query(`
            ALTER TABLE "batch_data" DROP CONSTRAINT "FK_b63b78d6e8155f6783790e93e66"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d227f10c6269ee341b802dbb58"
        `);
        await queryRunner.query(`
            DROP TABLE "tax_payer"
        `);
        await queryRunner.query(`
            DROP TABLE "sequential_segment"
        `);
        await queryRunner.query(`
            DROP TABLE "sequential_cancellation"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9277a41c2299387b03dfa049a5"
        `);
        await queryRunner.query(`
            DROP TABLE "payment_method"
        `);
        await queryRunner.query(`
            DROP TABLE "parameter"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d65a54dbcb05350dd0e4c746c7"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_98160f6fdd8386750532c2c51e"
        `);
        await queryRunner.query(`
            DROP TABLE "master_data_tc"
        `);
        await queryRunner.query(`
            DROP TABLE "itbis"
        `);
        await queryRunner.query(`
            DROP TABLE "invoice_manual"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_436d4e71bc63da745468c29923"
        `);
        await queryRunner.query(`
            DROP TABLE "external_client_invoice"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."external_client_invoice_operation_mode_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."external_client_invoice_supply_method_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_10797097cd691cdd05dc71e056"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_1f5bb2eabca5922b52c653bcdf"
        `);
        await queryRunner.query(`
            DROP TABLE "event_log"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_28ff6e5cf6470e2ea0404d094a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_107f3444f959e8f90147698c0b"
        `);
        await queryRunner.query(`
            DROP TABLE "entity_email_notification"
        `);
        await queryRunner.query(`
            DROP TABLE "enterprise_type"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."UIX_economic_activity_code"
        `);
        await queryRunner.query(`
            DROP TABLE "economic_activity"
        `);
        await queryRunner.query(`
            DROP TABLE "ecf_item"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."ecf_item_billing_indicator_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."ecf_item_economic_activity_type_enum"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_5095046c97f3ee6400e32170fe"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6741ae2f25fb2bc5e24ccd12d9"
        `);
        await queryRunner.query(`
            DROP TABLE "ecf"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."ecf_payment_type_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."ecf_status_enum"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."ecf_taxable_amount_indicator_enum"
        `);
        await queryRunner.query(`
            DROP TABLE "ecf_tracer"
        `);
        await queryRunner.query(`
            DROP TABLE "sequential"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_a0b8da616a53c0c773e17dfea4"
        `);
        await queryRunner.query(`
            DROP TABLE "type_tax_receipt"
        `);
        await queryRunner.query(`
            DROP TABLE "type_of_income"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."type_of_income_economic_activity_type_enum"
        `);
        await queryRunner.query(`
            DROP TABLE "cancellation_type"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_638479fc29fab932b7ab0aea91"
        `);
        await queryRunner.query(`
            DROP TABLE "branch"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_018450f0d7cd827df86f42002c"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e5610e8840e7013488421e27e5"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_0ed8cc4f4146844c656af6106c"
        `);
        await queryRunner.query(`
            DROP TABLE "batch_data"
        `);
        await queryRunner.query(`
            DROP TABLE "batch"
        `);
    }

}
