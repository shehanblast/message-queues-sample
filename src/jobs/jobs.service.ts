import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Job, JobStatus } from './entities/job.entity';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    @InjectRepository(Job)
    private jobRepo: Repository<Job>,
    private dataSource: DataSource,
  ) {}

  // Called by API — enqueue a new job
  async enqueue(type: string, payload: Record<string, any>): Promise<Job> {
    const job = this.jobRepo.create({ type, payload });
    return this.jobRepo.save(job);
  }

  // Called by poller — claim ONE job atomically
  // SELECT FOR UPDATE SKIP LOCKED is the critical piece here
  async claimNextJob(): Promise<Job | null> {
    return this.dataSource.transaction(async (manager) => {
      const job = await manager
        .createQueryBuilder(Job, 'job')
        .where('job.status = :status', { status: 'pending' })
        .orderBy('job.createdAt', 'ASC') // FIFO
        .setLock('pessimistic_write_or_fail') // SELECT FOR UPDATE SKIP LOCKED
        .getOne();

      if (!job) return null;

      // Mark as processing immediately inside the transaction
      job.status = 'processing';
      job.processedAt = new Date();
      job.attempts += 1;

      return manager.save(job);
    });
  }

  async markCompleted(
    jobId: string,
    result: Record<string, any>,
  ): Promise<void> {
    await this.jobRepo.update(jobId, {
      status: 'completed',
      result,
      completedAt: new Date(),
    });
  }

  async markFailed(jobId: string, error: string): Promise<void> {
    const job = await this.jobRepo.findOneBy({ id: jobId });
    if (!job) return;

    const isExhausted = job.attempts >= job.maxAttempts;

    await this.jobRepo.update(jobId, {
      status: isExhausted ? 'failed' : 'pending', // retry if attempts left
      error,
    });

    if (isExhausted) {
      this.logger.warn(
        `Job ${jobId} permanently failed after ${job.attempts} attempts`,
      );
    } else {
      this.logger.log(
        `Job ${jobId} back to pending. Attempts: ${job.attempts}/${job.maxAttempts}`,
      );
    }
  }

  async getJobById(jobId: string): Promise<Job | null> {
    return this.jobRepo.findOneBy({ id: jobId });
  }

  // Useful to see the queue state
  async getQueueStats(): Promise<Record<JobStatus | string, number>> {
    const counts = await this.jobRepo
      .createQueryBuilder('job')
      .select('job.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('job.status')
      .getRawMany();

    return counts.reduce((acc, row) => {
      acc[row.status] = parseInt(row.count);
      return acc;
    }, {});
  }
}
