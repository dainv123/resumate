import {
  Controller,
  Get,
  Header,
  Post,
  Body,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { AnalyticsService } from './analytics.service';
import { ApplicationsAnalyticsService } from './applications-analytics.service';
import { TrackActivity } from '../../common/decorators/track-activity.decorator';
import { ActivityType } from '../../common/enums/activity-type.enum';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(
    private analyticsService: AnalyticsService,
    private applicationsAnalytics: ApplicationsAnalyticsService,
  ) {}

  @Get('applications/summary')
  getApplicationsSummary(
    @GetUser('id') userId: string,
    @Query('range') range?: string,
  ) {
    return this.applicationsAnalytics.getSummary(userId, range);
  }

  @Get('applications/export.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportApplicationsCsv(
    @GetUser('id') userId: string,
    @Query('range') range: string | undefined,
    @Res() res: Response,
  ) {
    const csv = await this.applicationsAnalytics.exportCsv(userId, range);
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="job-applications.csv"',
    );
    res.send(csv);
  }

  @Get('stats')
  @TrackActivity(ActivityType.ANALYTICS_VIEWED, {
    getMetadata: (result, context) => ({
      viewType: 'stats',
      dataPoints: Object.keys(result?.stats || {}).length,
    }),
  })
  async getStats(@GetUser('id') userId: string) {
    return this.analyticsService.getStats(userId);
  }

  @Get('exports')
  async getExportHistory(
    @GetUser('id') userId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 50;
    return this.analyticsService.getExportHistory(userId, limitNum);
  }

  @Get('activity')
  async getActivityLog(
    @GetUser('id') userId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 100;
    return this.analyticsService.getActivityLog(userId, limitNum);
  }

  @Get('exports-by-format')
  async getExportsByFormat(@GetUser('id') userId: string) {
    return this.analyticsService.getExportsByFormat(userId);
  }

  @Get('activities-by-type')
  async getActivitiesByType(@GetUser('id') userId: string) {
    return this.analyticsService.getActivitiesByType(userId);
  }

  @Get('timeline')
  async getTimelineData(
    @GetUser('id') userId: string,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days) : 30;
    return this.analyticsService.getTimelineData(userId, daysNum);
  }

  @Post('track')
  async trackActivity(
    @GetUser('id') userId: string,
    @Body() body: { action: string; resourceId?: string; metadata?: any },
  ) {
    await this.analyticsService.trackActivity(
      userId,
      body.action,
      body.resourceId,
      body.metadata,
    );
    return { success: true };
  }
}
