import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Job } from './entities/job.entity';
import { JobsService } from './jobs.service';
import { JobsPoller } from './jobs.poller';
import { ReportsModule } from '../reports/reports.module';
import { ReportsService } from 'src/reports/reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([Job])],
  providers: [JobsService, JobsPoller, ReportsService],
  exports: [JobsService],
})
export class JobsModule {}
