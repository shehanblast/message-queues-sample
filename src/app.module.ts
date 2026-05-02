import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ConfigModule } from '@nestjs/config';
import { QueuesModule } from './queues/queues.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [ConfigModule.forRoot(), QueuesModule, ReportsModule],
  // controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
