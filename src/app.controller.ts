import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ReportsService } from './reports/reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('generate')
  @HttpCode(HttpStatus.OK)
  async generateReport(@Body() body: { userId: string }) {
    const { userId } = body;

    if (!userId) {
      return { error: 'userId is required' };
    }

    // THIS IS THE PROBLEM — caller waits here until report is done
    const result = await this.reportsService.generateReport(userId);
    return result;
  }
}
