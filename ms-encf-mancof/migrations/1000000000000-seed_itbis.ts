import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedItbis1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    INSERT    INTO "itbis" ("processed_by", "processed_at", "deleted_at", "value", "effective_date")
    VALUES    ('system', DEFAULT, DEFAULT, 0.18, '2021-01-01'),
              ('system', DEFAULT, DEFAULT, 0.16, '2013-01-01')
              ON CONFLICT (effective_date) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }
}
