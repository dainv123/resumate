import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Compatibility analyses were stored without matched experience and missing
 * requirements, so every reuse and history view dropped those sections.
 */
export class AddAnalysisExperienceFields1761500000007
  implements MigrationInterface
{
  name = 'AddAnalysisExperienceFields1761500000007';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "cv_matching_analyses"
      ADD COLUMN IF NOT EXISTS "matchedExperience" jsonb,
      ADD COLUMN IF NOT EXISTS "missingRequirements" jsonb
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "cv_matching_analyses"
      DROP COLUMN IF EXISTS "missingRequirements",
      DROP COLUMN IF EXISTS "matchedExperience"
    `);
  }
}
