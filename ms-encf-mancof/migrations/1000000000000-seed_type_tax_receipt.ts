import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedTypeTaxReceipt1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    INSERT INTO
    type_tax_receipt (type, name, processed_by)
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
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }
}
