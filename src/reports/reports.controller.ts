import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { JobStatus, QueueStats, ReportsService } from './reports.service';

interface GenerateReportDto {
  userId: string;
  priority?: number;
  delayMs?: number;
}

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('generate')
  @HttpCode(HttpStatus.ACCEPTED)
  async generate(@Body() dto: GenerateReportDto): Promise<{ jobId: string }> {
    const jobId = await this.reportsService.generateReport(dto.userId, {
      priority: dto.priority,
      delayMs: dto.delayMs,
    });
    return { jobId };
  }

  // Must be defined before status/:jobId to prevent 'queue' matching the param
  @Get('queue/stats')
  async queueStats(): Promise<QueueStats> {
    return this.reportsService.getQueueStats();
  }

  @Get('status/:jobId')
  async status(@Param('jobId') jobId: string): Promise<JobStatus> {
    return this.reportsService.getJobStatus(jobId);
  }
}