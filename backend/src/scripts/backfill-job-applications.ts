/**
 * One-shot: create JobApplication (stage=applied, source=tailor) for each
 * tailored CV that has a jobDescriptionId and no existing application for that pair.
 *
 * Run: npx ts-node -r tsconfig-paths/register src/scripts/backfill-job-applications.ts
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cv } from '../modules/cv/entities/cv.entity';
import { JobApplication } from '../modules/job-applications/entities/job-application.entity';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  const cvRepo = app.get<Repository<Cv>>(getRepositoryToken(Cv));
  const appRepo = app.get<Repository<JobApplication>>(
    getRepositoryToken(JobApplication),
  );

  const tailored = await cvRepo.find({
    where: { isTailored: true },
    select: [
      'id',
      'userId',
      'jobDescriptionId',
      'originalFileName',
      'createdAt',
    ],
  });

  let created = 0;
  let skipped = 0;

  for (const cv of tailored) {
    if (!cv.jobDescriptionId) {
      skipped += 1;
      continue;
    }
    const existing = await appRepo.findOne({
      where: {
        userId: cv.userId,
        cvId: cv.id,
        jobDescriptionId: cv.jobDescriptionId,
        source: 'tailor',
      },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    const row = appRepo.create({
      userId: cv.userId,
      cvId: cv.id,
      jobDescriptionId: cv.jobDescriptionId,
      title: cv.originalFileName || 'Tailored application',
      company: null,
      stage: 'applied',
      appliedAt: cv.createdAt ?? new Date(),
      source: 'tailor',
      firstResponseAt: null,
      offerAt: null,
      closedAt: null,
      notes: null,
    });
    await appRepo.save(row);
    created += 1;
  }

  console.log(
    `backfill-job-applications: created=${created} skipped=${skipped} scanned=${tailored.length}`,
  );
  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
