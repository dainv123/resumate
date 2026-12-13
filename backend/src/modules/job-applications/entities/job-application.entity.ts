import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Cv } from '../../cv/entities/cv.entity';
import { JobDescription } from '../../cv/entities/job-description.entity';

export type JobApplicationStage =
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'closed';

export const JOB_APPLICATION_STAGES: JobApplicationStage[] = [
  'applied',
  'screening',
  'interview',
  'offer',
  'closed',
];

@Entity('job_applications')
@Index(['userId', 'appliedAt'])
@Index(['userId', 'stage'])
export class JobApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  jobDescriptionId: string | null;

  @Column({ type: 'uuid', nullable: true })
  cvId: string | null;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'varchar', nullable: true })
  company: string | null;

  @Column({ type: 'varchar', default: 'applied' })
  stage: JobApplicationStage;

  @Column({ type: 'timestamptz' })
  appliedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  firstResponseAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  offerAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  closedAt: Date | null;

  @Column({ type: 'varchar', nullable: true })
  source: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => JobDescription, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'jobDescriptionId' })
  jobDescription: JobDescription | null;

  @ManyToOne(() => Cv, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'cvId' })
  cv: Cv | null;
}
