-- migrations\1718906726477-cf_id_primary_key.ts
ALTER TABLE "cf"
            ADD "id" SERIAL NOT NULL;

ALTER TABLE "cf" DROP CONSTRAINT "PK_2994d31cedbf336a539467a11ba";

ALTER TABLE "cf"
            ALTER COLUMN "id_ncf" DROP NOT NULL;

ALTER TABLE "cf"
            ADD CONSTRAINT "PK_54264f06ee9e418bb0fc9205275" PRIMARY KEY ("id");

ALTER TABLE "cf"
            ALTER COLUMN "tipo_identificacion" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "identificacion" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "nombre" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "descripcion_tipo_comprobante" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "itbis" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "numero_comprobante" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "importe_comprobante" DROP NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "periodo" DROP NOT NULL;
CREATE INDEX "IDX_9307c3b44191b7d0a51a1f9f16" ON "cf" ("identificacion", "fecha_documento");
