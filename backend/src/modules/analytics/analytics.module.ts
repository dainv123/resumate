import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { ApplicationsAnalyticsService } from './applications-analytics.service';
import { Analytics } from './entities/analytics.entity';
import { Cv } from '../cv/entities/cv.entity';
import { JobApplicationsModule } from '../job-applications/job-applications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Analytics, Cv]),
    JobApplicationsModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, ApplicationsAnalyticsService],
  exports: [AnalyticsService, ApplicationsAnalyticsService],
})
export class AnalyticsModule {}
