import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { InAppNotificationsService } from './in-app-notifications.service';

@Controller('in-app-notifications')
@UseGuards(JwtAuthGuard)
export class InAppNotificationsController {
  constructor(private readonly service: InAppNotificationsService) {}

  @Get()
  list(
    @GetUser('id') userId: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    const n = limit ? parseInt(limit, 10) : 30;
    const filter =
      status === 'unread' || status === 'read' || status === 'all'
        ? status
        : 'all';
    return this.service.list(userId, Number.isFinite(n) ? n : 30, filter);
  }

  @Get('unread-count')
  async unreadCount(@GetUser('id') userId: string) {
    const count = await this.service.unreadCount(userId);
    return { count };
  }

  @Patch(':id/read')
  markRead(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.markRead(id, userId);
  }

  @Patch(':id/unread')
  markUnread(
    @GetUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.markUnread(id, userId);
  }

  @Post('read-all')
  markAllRead(@GetUser('id') userId: string) {
    return this.service.markAllRead(userId);
  }
}
