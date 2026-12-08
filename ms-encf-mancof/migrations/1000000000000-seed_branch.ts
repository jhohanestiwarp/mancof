import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedBranch1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    insert into "public"."branch" ("code", "code_t_24", "deleted_at", "id", "name", "processed_at", "processed_by", "tag")
    values ('001', '20301017999', DEFAULT, DEFAULT, 'OFICINA PRINCIPAL', DEFAULT, 'system', DEFAULT)
    ON CONFLICT (code) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }

}
