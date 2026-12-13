import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInAppNotifications1761700000000
  implements MigrationInterface
{
  name = 'CreateInAppNotifications1761700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "in_app_notifications" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "userId" uuid NOT NULL,
        "type" varchar NOT NULL,
        "title" varchar NOT NULL,
        "body" text NOT NULL,
        "href" varchar,
        "readAt" TIMESTAMPTZ,
        "meta" jsonb,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_in_app_notifications" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_in_app_notifications_user_created"
      ON "in_app_notifications" ("userId", "createdAt")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_in_app_notifications_user_read"
      ON "in_app_notifications" ("userId", "readAt")
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "in_app_notifications"
          ADD CONSTRAINT "FK_in_app_notifications_user"
          FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL; END $$
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "in_app_notifications" DROP CONSTRAINT IF EXISTS "FK_in_app_notifications_user"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_in_app_notifications_user_read"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_in_app_notifications_user_created"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "in_app_notifications"`);
  }
}
