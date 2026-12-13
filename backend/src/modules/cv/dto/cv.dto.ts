import {
  IsString,
  IsOptional,
  IsBoolean,
  ValidateIf,
  MinLength,
} from 'class-validator';
import type { CVData } from '../../../shared/interfaces/cv-data.interface';

export class CreateCvDto {
  @IsString()
  originalFileName: string;

  @IsOptional()
  @IsString()
  fileUrl?: string;

  @IsOptional()
  parsedData?: CVData;
}

export class UpdateCvDto {
  @IsOptional()
  @IsString()
  originalFileName?: string;

  @IsOptional()
  parsedData?: CVData;

  @IsOptional()
  @IsBoolean()
  isTailored?: boolean;

  @IsOptional()
  @IsString()
  tailoredForJob?: string;
}

export class CreateJobDescriptionDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  description: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  salary?: string;

  @IsOptional()
  @IsString()
  experience?: string;
}

/** Shared: either jobDescriptionId or jobDescription text is required. */
export class JobRunDto {
  @IsOptional()
  @IsString()
  jobDescriptionId?: string;

  @ValidateIf((o: JobRunDto) => !o.jobDescriptionId)
  @IsString()
  @MinLength(1)
  jobDescription?: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  language?: string;
}

export class TailorCvDto extends JobRunDto {
  @IsOptional()
  @IsBoolean()
  forceNew?: boolean;
}

export class AnalyzeCompatibilityDto extends JobRunDto {
  @IsOptional()
  @IsBoolean()
  forceNew?: boolean;
}

export class GenerateCoverLetterDto extends JobRunDto {
  @IsOptional()
  @IsBoolean()
  forceNew?: boolean;
}

export class QuickBuildCvDto {
  @IsString()
  name: string;

  @IsString()
  email: string;

  @IsString()
  targetRole: string;

  @IsString()
  jobDescription: string;

  @IsOptional()
  @IsString()
  template?: string;

  @IsOptional()
  @IsString()
  language?: string;
}

export class CvResponseDto {
  id: string;
  userId: string;
  originalFileName: string;
  fileUrl: string;
  parsedData: CVData;
  version: number;
  isTailored: boolean;
  tailoredForJob?: string;
  createdAt: Date;
  updatedAt: Date;
}
