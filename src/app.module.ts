import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ReportsModule } from './reports/reports.module';
import { ReportsService } from './reports/reports.service';
import { JobsModule } from './jobs/jobs.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ReportsModule, JobsModule, ConfigModule.forRoot()],
  // controllers: [AppController],
  providers: [AppService, ReportsService],
})
export class AppModule {}
