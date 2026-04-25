import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { ReportsService } from '../reports/reports.service';

@Injectable()
export class JobsPoller
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(JobsPoller.name);
  private isRunning = false;
  private pollInterval = 2000; // poll every 2 seconds
  private timer: NodeJS.Timeout;

  constructor(
    private readonly jobsService: JobsService,
    private readonly reportsService: ReportsService,
  ) {}

  // Starts automatically when NestJS app boots
  onApplicationBootstrap() {
    this.logger.log('Poller started');
    this.isRunning = true;
    this.poll();
  }

  // Stops cleanly when app shuts down
  onApplicationShutdown() {
    this.logger.log('Poller shutting down');
    this.isRunning = false;
    clearTimeout(this.timer);
  }

  private async poll() {
    if (!this.isRunning) return;

    try {
      const job = await this.jobsService.claimNextJob();
      console.log('🚀 ~ JobsPoller ~ poll ~ job:');

      if (job) {
        this.logger.log(`Picked up job ${job.id} (type: ${job.type})`);
        await this.processJob(job);
      }
    } catch (err) {
      this.logger.error('Poller error:', err.message);
    }

    // Schedule next poll
    this.timer = setTimeout(() => this.poll(), this.pollInterval);
  }

  private async processJob(job: any) {
    try {
      let result: Record<string, any>;

      // Route to the right handler by job type
      switch (job.type) {
        case 'generate_report':
          result = await this.reportsService.generateReport(job.payload.userId);
          break;
        default:
          throw new Error(`Unknown job type: ${job.type}`);
      }

      await this.jobsService.markCompleted(job.id, result);
      this.logger.log(`Job ${job.id} completed`);
    } catch (err) {
      this.logger.error(`Job ${job.id} failed: ${err.message}`);
      await this.jobsService.markFailed(job.id, err.message);
    }
  }
}
