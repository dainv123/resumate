import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type InAppNotificationType =
  | 'application_tracked'
  | 'application_stage_changed';

export type InAppNotificationMeta = {
  jobApplicationId?: string;
  jobDescriptionId?: string | null;
  stage?: string;
};

@Entity('in_app_notifications')
@Index(['userId', 'createdAt'])
@Index(['userId', 'readAt'])
export class InAppNotification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar' })
  type: InAppNotificationType;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'varchar', nullable: true })
  href: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  meta: InAppNotificationMeta | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
