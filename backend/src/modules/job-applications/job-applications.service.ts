import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import {
  JobApplication,
  JobApplicationStage,
  JOB_APPLICATION_STAGES,
} from './entities/job-application.entity';
import {
  CreateJobApplicationDto,
  UpdateJobApplicationDto,
} from './dto/job-application.dto';
import { Cv } from '../cv/entities/cv.entity';
import { InAppNotificationsService } from '../in-app-notifications/in-app-notifications.service';

const RESPONSE_STAGES: JobApplicationStage[] = [
  'screening',
  'interview',
  'offer',
];

@Injectable()
export class JobApplicationsService {
  constructor(
    @InjectRepository(JobApplication)
    private readonly repo: Repository<JobApplication>,
    @InjectRepository(Cv)
    private readonly cvRepo: Repository<Cv>,
    private readonly inAppNotifications: InAppNotificationsService,
  ) {}

  async create(
    userId: string,
    dto: CreateJobApplicationDto,
  ): Promise<JobApplication> {
    const stage = dto.stage ?? 'applied';
    const appliedAt = dto.appliedAt ? new Date(dto.appliedAt) : new Date();
    const app = this.repo.create({
      userId,
      title: dto.title,
      company: dto.company ?? null,
      jobDescriptionId: dto.jobDescriptionId ?? null,
      cvId: dto.cvId ?? null,
      stage,
      appliedAt,
      source: dto.source ?? 'manual',
      notes: dto.notes ?? null,
      firstResponseAt: null,
      offerAt: null,
      closedAt: null,
    });
    this.applyStageSideEffects(app, 'applied', stage);
    const saved = await this.repo.save(app);
    await this.inAppNotifications.createAndPush(userId, {
      type: 'application_tracked',
      title: 'Application tracked',
      body: `${saved.title} marked as ${saved.stage}`,
      href: '/dashboard/jobs',
      meta: {
        jobApplicationId: saved.id,
        jobDescriptionId: saved.jobDescriptionId,
        stage: saved.stage,
      },
    });
    return saved;
  }

  async findAll(
    userId: string,
    opts: { from?: string; to?: string; stage?: string; limit?: number } = {},
  ): Promise<JobApplication[]> {
    const where: FindOptionsWhere<JobApplication> = { userId };
    if (opts.stage && JOB_APPLICATION_STAGES.includes(opts.stage as JobApplicationStage)) {
      where.stage = opts.stage as JobApplicationStage;
    }
    if (opts.from && opts.to) {
      where.appliedAt = Between(new Date(opts.from), new Date(opts.to));
    } else if (opts.from) {
      where.appliedAt = MoreThanOrEqual(new Date(opts.from));
    } else if (opts.to) {
      where.appliedAt = LessThanOrEqual(new Date(opts.to));
    }

    return this.repo.find({
      where,
      order: { appliedAt: 'DESC' },
      take: Math.min(opts.limit ?? 200, 500),
      relations: ['cv'],
    });
  }

  async findOne(id: string, userId: string): Promise<JobApplication> {
    const app = await this.repo.findOne({
      where: { id, userId },
      relations: ['cv'],
    });
    if (!app) throw new NotFoundException('Job application not found');
    return app;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateJobApplicationDto,
  ): Promise<JobApplication> {
    const app = await this.findOne(id, userId);
    const prevStage = app.stage;

    if (dto.title !== undefined) app.title = dto.title;
    if (dto.company !== undefined) app.company = dto.company;
    if (dto.jobDescriptionId !== undefined)
      app.jobDescriptionId = dto.jobDescriptionId;
    if (dto.cvId !== undefined) app.cvId = dto.cvId;
    if (dto.appliedAt !== undefined) app.appliedAt = new Date(dto.appliedAt);
    if (dto.source !== undefined) app.source = dto.source;
    if (dto.notes !== undefined) app.notes = dto.notes;
    if (dto.firstResponseAt !== undefined) {
      app.firstResponseAt = dto.firstResponseAt
        ? new Date(dto.firstResponseAt)
        : null;
    }
    const stageChanged =
      dto.stage !== undefined && dto.stage !== prevStage;
    if (dto.stage !== undefined) {
      this.applyStageSideEffects(app, prevStage, dto.stage);
      app.stage = dto.stage;
    }

    const saved = await this.repo.save(app);
    if (stageChanged) {
      await this.inAppNotifications.createAndPush(userId, {
        type: 'application_stage_changed',
        title: 'Application stage updated',
        body: `${saved.title} moved to ${saved.stage}`,
        href: '/dashboard/jobs',
        meta: {
          jobApplicationId: saved.id,
          jobDescriptionId: saved.jobDescriptionId,
          stage: saved.stage,
        },
      });
    }
    return saved;
  }

  async remove(id: string, userId: string): Promise<{ id: string }> {
    const app = await this.findOne(id, userId);
    await this.repo.remove(app);
    return { id };
  }

  /** Shared for analytics aggregation. */
  async findInRange(
    userId: string,
    from: Date,
    to: Date,
  ): Promise<JobApplication[]> {
    return this.repo.find({
      where: {
        userId,
        appliedAt: Between(from, to),
      },
      relations: ['cv'],
      order: { appliedAt: 'ASC' },
    });
  }

  applyStageSideEffects(
    app: JobApplication,
    _prev: JobApplicationStage,
    next: JobApplicationStage,
  ): void {
    if (RESPONSE_STAGES.includes(next) && !app.firstResponseAt) {
      app.firstResponseAt = new Date();
    }
    if (next === 'offer' && !app.offerAt) {
      app.offerAt = new Date();
    }
    if (next === 'closed' && !app.closedAt) {
      app.closedAt = new Date();
    }
    if (next !== 'closed') {
      app.closedAt = null;
    }
    if (next !== 'offer' && next !== 'closed') {
      // keep offerAt history if they move backward from offer — do not clear
    }
  }

  async resolveCvLabel(cvId: string | null, cv?: Cv | null): Promise<string> {
    if (cv?.originalFileName) return cv.originalFileName;
    if (!cvId) return 'Unassigned CV';
    const found = await this.cvRepo.findOne({
      where: { id: cvId },
      select: ['id', 'originalFileName'],
    });
    return found?.originalFileName || cvId;
  }
}
