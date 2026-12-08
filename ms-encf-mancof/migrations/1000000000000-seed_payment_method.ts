import { MigrationInterface, QueryRunner } from "typeorm"

export class PaymentMethod1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    INSERT INTO payment_method (processed_by,code,"name") VALUES
    ('system',1,'Efectivo'),
    ('system',2,'Cheque/Transferencia/Depósito'),
    ('system',3,'Tarjeta de Débito/Crédito'),
    ('system',4,'Venta a Crédito'),
    ('system',5,'Bonos o Certificados de regalo'),
    ('system',6,'Permuta'),
    ('system',7,'Nota de crédito'),
    ('system',8,'Otras Formas de pago')
    ON CONFLICT (code) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }
}
