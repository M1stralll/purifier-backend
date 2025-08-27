import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CronService } from './cron.service';
import { PromoModule } from '../modules/promotion/promo.module';
import { TelegramModule } from './telegram.module';

@Module({
  imports: [ConfigModule, PromoModule, TelegramModule],
  providers: [CronService],
  exports: [CronService],
})
export class CronModule {}
