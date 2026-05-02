import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Job, JobProgress, JobState, Queue } from 'bullmq';
import {
  GenerateReportPayload,
  GenerateReportResult,
  JOBS,
  REPORT_QUEUE,
} from '../queues/queue.constants';

interface EnqueueOptions {
  priority?: number;
  delayMs?: number;
}

export interface JobStatus {
  jobId: string;
  state: JobState | 'unknown';
  progress: JobProgress;
  result: GenerateReportResult | null;
  failedReason: string | undefined;
  attempts: number;
  createdAt: number | undefined;
  processedAt: number | undefined;
  finishedAt: number | undefined;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectQueue(REPORT_QUEUE)
    private readonly reportQueue: Queue<GenerateReportPayload, GenerateReportResult>,
  ) {}

  async generateReport(userId: string, options: EnqueueOptions = {}): Promise<string> {
    const job: Job<GenerateReportPayload, GenerateReportResult> =
      await this.reportQueue.add(
        JOBS.GENERATE_REPORT,
        { userId },
        {
          priority: options.priority,
          delay: options.delayMs,
        },
      );
    return job.id!;
  }

  async getJobStatus(jobId: string): Promise<JobStatus> {
    const job = await this.reportQueue.getJob(jobId);

    if (!job) {
      return {
        jobId,
        state: 'unknown',
        progress: 0,
        result: null,
        failedReason: undefined,
        attempts: 0,
        createdAt: undefined,
        processedAt: undefined,
        finishedAt: undefined,
      };
    }

    const state = await job.getState();

    return {
      jobId: job.id!,
      state,
      progress: job.progress,
      result: job.returnvalue ?? null,
      failedReason: job.failedReason,
      attempts: job.attemptsMade,
      createdAt: job.timestamp,
      processedAt: job.processedOn,
      finishedAt: job.finishedOn,
    };
  }

  async getQueueStats(): Promise<QueueStats> {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.reportQueue.getWaitingCount(),
      this.reportQueue.getActiveCount(),
      this.reportQueue.getCompletedCount(),
      this.reportQueue.getFailedCount(),
      this.reportQueue.getDelayedCount(),
    ]);

    return { waiting, active, completed, failed, delayed };
  }
}