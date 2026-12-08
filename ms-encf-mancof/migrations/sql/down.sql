-- migrations\1718906726477-cf_id_primary_key.ts
DROP INDEX "public"."IDX_9307c3b44191b7d0a51a1f9f16";

ALTER TABLE "cf"
            ALTER COLUMN "periodo"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "importe_comprobante"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "numero_comprobante"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "itbis"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "descripcion_tipo_comprobante"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "nombre"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "identificacion"
            SET NOT NULL;

ALTER TABLE "cf"
            ALTER COLUMN "tipo_identificacion"
            SET NOT NULL;

ALTER TABLE "cf" DROP CONSTRAINT "PK_54264f06ee9e418bb0fc9205275";

ALTER TABLE "cf"
            ADD CONSTRAINT "PK_0faaae705b4d55453622f5e06e6" PRIMARY KEY ("id_ncf", "id");

ALTER TABLE "cf"
            ALTER COLUMN "id_ncf"
            SET NOT NULL;

ALTER TABLE "cf" DROP CONSTRAINT "PK_0faaae705b4d55453622f5e06e6";

ALTER TABLE "cf"
            ADD CONSTRAINT "PK_2994d31cedbf336a539467a11ba" PRIMARY KEY ("id_ncf");

ALTER TABLE "cf" DROP COLUMN "id";

