-- migrations\1717730334653-cf_has_been_added.ts
CREATE TABLE "cf" (
    	        id serial4 NOT NULL,
                "processed_by" character varying NOT NULL DEFAULT 'system',
                "processed_at" TIMESTAMP NOT NULL DEFAULT now(),
                "id_ncf" character varying NOT NULL,
                "tipo_identificacion" character varying NOT NULL,
                "identificacion" character varying NOT NULL,
                "nombre" character varying NOT NULL,
                "direccion" character varying,
                "fecha_documento" date NOT NULL,
                "fecha_vencimiento" date NOT NULL,
                "descripcion_tipo_comprobante" character varying NOT NULL,
                "concepto" character varying,
                "nota" character varying,
                "itbis" numeric(10, 2) NOT NULL,
                "ncf_padre" character varying,
                "numero_comprobante" character varying NOT NULL,
                "importe_comprobante" numeric(14, 4) NOT NULL,
                "periodo" character varying NOT NULL,
                CONSTRAINT "PK_2994d31cedbf336a539467a11ba" PRIMARY KEY ("id")
            );
            COMMENT ON COLUMN "cf"."processed_by" IS 'Usuario que afectó el registro';
            COMMENT ON COLUMN "cf"."processed_at" IS 'Fecha en que el registro fue afectado';

CREATE INDEX "IDX_78cad3b0cbd12e6d2d0930f639" ON "cf" ("identificacion");

CREATE INDEX "IDX_bbb5a42c227c152b7ca240a3bd" ON "cf" ("fecha_documento");
