import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, IsNull, Not, Repository } from 'typeorm';
import {
  InAppNotification,
  InAppNotificationMeta,
  InAppNotificationType,
} from './entities/in-app-notification.entity';
import { NotificationsGateway } from './notifications.gateway';

export type CreateInAppNotificationInput = {
  type: InAppNotificationType;
  title: string;
  body: string;
  href?: string | null;
  meta?: InAppNotificationMeta | null;
};

export type InAppNotificationStatusFilter = 'all' | 'unread' | 'read';

@Injectable()
export class InAppNotificationsService {
  constructor(
    @InjectRepository(InAppNotification)
    private readonly repo: Repository<InAppNotification>,
    private readonly gateway: NotificationsGateway,
  ) {}

  async createAndPush(
    userId: string,
    input: CreateInAppNotificationInput,
  ): Promise<InAppNotification> {
    const row = this.repo.create({
      userId,
      type: input.type,
      title: input.title,
      body: input.body,
      href: input.href ?? '/dashboard/jobs',
      readAt: null,
      meta: input.meta ?? null,
    });
    const saved = await this.repo.save(row);
    this.gateway.emitToUser(userId, 'notification', this.toDto(saved));
    return saved;
  }

  async list(
    userId: string,
    limit = 30,
    status: InAppNotificationStatusFilter = 'all',
  ): Promise<ReturnType<InAppNotificationsService['toDto']>[]> {
    const where: FindOptionsWhere<InAppNotification> = { userId };
    if (status === 'unread') where.readAt = IsNull();
    if (status === 'read') where.readAt = Not(IsNull());

    const rows = await this.repo.find({
      where,
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
    return rows.map((r) => this.toDto(r));
  }

  async unreadCount(userId: string): Promise<number> {
    return this.repo.count({
      where: { userId, readAt: IsNull() },
    });
  }

  async markRead(
    id: string,
    userId: string,
  ): Promise<ReturnType<InAppNotificationsService['toDto']>> {
    const row = await this.repo.findOne({ where: { id, userId } });
    if (!row) throw new NotFoundException('Notification not found');
    if (!row.readAt) {
      row.readAt = new Date();
      await this.repo.save(row);
    }
    return this.toDto(row);
  }

  async markUnread(
    id: string,
    userId: string,
  ): Promise<ReturnType<InAppNotificationsService['toDto']>> {
    const row = await this.repo.findOne({ where: { id, userId } });
    if (!row) throw new NotFoundException('Notification not found');
    if (row.readAt) {
      row.readAt = null;
      await this.repo.save(row);
    }
    return this.toDto(row);
  }

  async markAllRead(userId: string): Promise<{ updated: number }> {
    const result = await this.repo.update(
      { userId, readAt: IsNull() },
      { readAt: new Date() },
    );
    return { updated: result.affected ?? 0 };
  }

  toDto(row: InAppNotification) {
    return {
      id: row.id,
      type: row.type,
      title: row.title,
      body: row.body,
      href: row.href,
      readAt: row.readAt ? row.readAt.toISOString() : null,
      meta: row.meta,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
