import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { JobApplicationsService } from './job-applications.service';
import {
  CreateJobApplicationDto,
  UpdateJobApplicationDto,
} from './dto/job-application.dto';

@Controller('job-applications')
@UseGuards(JwtAuthGuard)
export class JobApplicationsController {
  constructor(private readonly service: JobApplicationsService) {}

  @Post()
  create(
    @GetUser('id') userId: string,
    @Body() dto: CreateJobApplicationDto,
  ) {
    return this.service.create(userId, dto);
  }

  @Get()
  findAll(
    @GetUser('id') userId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('stage') stage?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll(userId, {
      from,
      to,
      stage,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.service.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @GetUser('id') userId: string,
    @Body() dto: UpdateJobApplicationDto,
  ) {
    return this.service.update(id, userId, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.service.remove(id, userId);
  }
}
