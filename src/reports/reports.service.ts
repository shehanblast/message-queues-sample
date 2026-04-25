import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  async generateReport(userId: string): Promise<object> {
    const startTime = Date.now();
    this.logger.log(`[${userId}] Report generation started...`);

    // Simulating heavy work — DB queries, PDF generation, email sending, etc.
    await this.fakeHeavyWork(3000); // 3 second blocking work

    const duration = Date.now() - startTime;
    this.logger.log(`[${userId}] Report done in ${duration}ms`);

    return {
      userId,
      reportId: `report_${Date.now()}`,
      status: 'completed',
      duration: `${duration}ms`,
      generatedAt: new Date().toISOString(),
    };
  }

  private fakeHeavyWork(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
