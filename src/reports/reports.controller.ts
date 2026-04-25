import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JobsService } from '../jobs/jobs.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly jobsService: JobsService) {}

  // Fire and forget — returns jobId immediately
  @Post('generate')
  @HttpCode(HttpStatus.ACCEPTED) // 202 — means "we got it, working on it"
  async generateReport(@Body() body: { userId: string }) {
    const job = await this.jobsService.enqueue('generate_report', {
      userId: body.userId,
    });

    return {
      jobId: job.id,
      status: job.status,
      message: 'Report queued. Poll /reports/status/:jobId for updates.',
    };
  }

  // Client polls this to check progress
  @Get('status/:jobId')
  async getStatus(@Param('jobId') jobId: string) {
    const job = await this.jobsService.getJobById(jobId);
    if (!job) return { error: 'Job not found' };

    return {
      jobId: job.id,
      status: job.status,
      attempts: job.attempts,
      result: job.result,
      error: job.error,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    };
  }

  // See the whole queue state
  @Get('queue/stats')
  async getQueueStats() {
    return this.jobsService.getQueueStats();
  }
}
