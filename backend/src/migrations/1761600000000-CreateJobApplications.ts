import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateJobApplications1761600000000 implements MigrationInterface {
  name = 'CreateJobApplications1761600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "job_applications" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "userId" uuid NOT NULL,
        "jobDescriptionId" uuid,
        "cvId" uuid,
        "title" varchar NOT NULL,
        "company" varchar,
        "stage" varchar NOT NULL DEFAULT 'applied',
        "appliedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "firstResponseAt" TIMESTAMPTZ,
        "offerAt" TIMESTAMPTZ,
        "closedAt" TIMESTAMPTZ,
        "source" varchar,
        "notes" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_job_applications" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_job_applications_user_applied"
      ON "job_applications" ("userId", "appliedAt")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_job_applications_user_stage"
      ON "job_applications" ("userId", "stage")
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "job_applications"
          ADD CONSTRAINT "FK_job_applications_user"
          FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "job_applications"
          ADD CONSTRAINT "FK_job_applications_job_description"
          FOREIGN KEY ("jobDescriptionId") REFERENCES "job_descriptions"("id") ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "job_applications"
          ADD CONSTRAINT "FK_job_applications_cv"
          FOREIGN KEY ("cvId") REFERENCES "cvs"("id") ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT IF EXISTS "FK_job_applications_cv"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT IF EXISTS "FK_job_applications_job_description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT IF EXISTS "FK_job_applications_user"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_job_applications_user_stage"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_job_applications_user_applied"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "job_applications"`);
  }
}
