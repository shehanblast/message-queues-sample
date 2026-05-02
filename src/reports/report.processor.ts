import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import {
  GenerateReportPayload,
  GenerateReportResult,
  JOBS,
  REPORT_QUEUE,
} from '../queues/queue.constants';

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

@Processor(REPORT_QUEUE, { concurrency: 5 })
export class ReportProcessor extends WorkerHost {
  private readonly logger = new Logger(ReportProcessor.name);

  async process(job: Job<GenerateReportPayload>): Promise<GenerateReportResult> {
    if (job.name === JOBS.GENERATE_REPORT) {
      return this.handleGenerateReport(job);
    }
    throw new Error(`Unknown job type: ${job.name}`);
  }

  private async handleGenerateReport(
    job: Job<GenerateReportPayload>,
  ): Promise<GenerateReportResult> {
    const { userId } = job.data;

    await sleep(500);
    await job.updateProgress(25);
    this.logger.log(`[${job.id}] 25% — started for user ${userId}`);

    await sleep(500);
    await job.updateProgress(50);
    this.logger.log(`[${job.id}] 50% — processing data`);

    await sleep(500);
    await job.updateProgress(75);
    this.logger.log(`[${job.id}] 75% — generating output`);

    await sleep(500);
    await job.updateProgress(100);
    this.logger.log(`[${job.id}] 100% — done`);

    return {
      reportId: `report_${userId}_${Date.now()}`,
      userId,
      generatedAt: new Date().toISOString(),
      data: { summary: 'Mock report data', recordCount: 42 },
    };
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<GenerateReportPayload>): void {
    this.logger.log(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<GenerateReportPayload> | undefined, error: Error): void {
    this.logger.error(`Job ${job?.id ?? 'unknown'} failed: ${error.message}`);
  }

  @OnWorkerEvent('stalled')
  onStalled(jobId: string): void {
    this.logger.warn(`Job ${jobId} stalled`);
  }
}