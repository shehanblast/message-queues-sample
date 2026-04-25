import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { DatabaseModule } from 'src/database/database.module';
import { JobsModule } from 'src/jobs/jobs.module';

@Module({
  imports: [DatabaseModule, JobsModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
