import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedTypeOfIncome1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    INSERT    INTO "type_of_income" ("id", "economic_activity_type","type", "processed_by", "processed_at", "deleted_at", "name")
    VALUES    (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '01', 'system', DEFAULT, DEFAULT, 'Ingreso por Operaciones (No financieras)'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '02', 'system', DEFAULT, DEFAULT, 'Ingresos Financieros'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '03', 'system', DEFAULT, DEFAULT, 'Ingresos Extraordinarios'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '04', 'system', DEFAULT, DEFAULT, 'Ingresos por Arrendamientos'),
              (DEFAULT, '1'::type_of_income_economic_activity_type_enum, '05', 'system', DEFAULT, DEFAULT, 'Ingresos por Venta de Activo Depreciable'),
              (DEFAULT, '2'::type_of_income_economic_activity_type_enum, '06', 'system', DEFAULT, DEFAULT, 'Otros Ingresos')
              ON CONFLICT (type) DO NOTHING;
          `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }

}
