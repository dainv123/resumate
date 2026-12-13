import {
  IsString,
  IsOptional,
  IsUUID,
  IsIn,
  IsDateString,
} from 'class-validator';
import { JOB_APPLICATION_STAGES } from '../entities/job-application.entity';

export class CreateJobApplicationDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsUUID()
  jobDescriptionId?: string;

  @IsOptional()
  @IsUUID()
  cvId?: string;

  @IsOptional()
  @IsDateString()
  appliedAt?: string;

  @IsOptional()
  @IsIn(JOB_APPLICATION_STAGES)
  stage?: (typeof JOB_APPLICATION_STAGES)[number];

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateJobApplicationDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  company?: string | null;

  @IsOptional()
  @IsUUID()
  jobDescriptionId?: string | null;

  @IsOptional()
  @IsUUID()
  cvId?: string | null;

  @IsOptional()
  @IsDateString()
  appliedAt?: string;

  @IsOptional()
  @IsIn(JOB_APPLICATION_STAGES)
  stage?: (typeof JOB_APPLICATION_STAGES)[number];

  @IsOptional()
  @IsDateString()
  firstResponseAt?: string | null;

  @IsOptional()
  @IsString()
  source?: string | null;

  @IsOptional()
  @IsString()
  notes?: string | null;
}
