import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedTypeOfParameter1000000000000 implements MigrationInterface {

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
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
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  }

}
