import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobDescription } from './entities/job-description.entity';
import { CreateJobDescriptionDto } from './dto/cv.dto';

@Injectable()
export class JobDescriptionService {
  constructor(
    @InjectRepository(JobDescription)
    private jobDescriptionRepository: Repository<JobDescription>,
  ) {}

  async createJobDescription(
    userId: string,
    title: string,
    description: string,
    company?: string,
    location?: string,
    salary?: string,
    experience?: string,
  ): Promise<JobDescription> {
    const jobDescription = this.jobDescriptionRepository.create({
      userId,
      title,
      description,
      company,
      location,
      salary,
      experience,
      requirements: {
        skills: [],
        education: [],
        experience: [],
        certifications: [],
      },
      keywords: [],
    });

    return this.jobDescriptionRepository.save(jobDescription);
  }

  async createFromDto(
    userId: string,
    dto: CreateJobDescriptionDto,
  ): Promise<JobDescription> {
    return this.createJobDescription(
      userId,
      dto.title.trim(),
      dto.description.trim(),
      dto.company?.trim() || undefined,
      dto.location?.trim() || undefined,
      dto.salary?.trim() || undefined,
      dto.experience?.trim() || undefined,
    );
  }

  async getJobDescriptionById(
    id: string,
    userId: string,
  ): Promise<JobDescription> {
    const jobDescription = await this.jobDescriptionRepository.findOne({
      where: { id, userId },
    });

    if (!jobDescription) {
      throw new NotFoundException('Job description not found');
    }

    return jobDescription;
  }

  async getUserJobDescriptions(userId: string): Promise<JobDescription[]> {
    return this.jobDescriptionRepository.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
    });
  }
}
