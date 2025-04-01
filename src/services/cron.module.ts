import { Module } from '@nestjs/common';
import { CronService } from './cron.service';
import { PromoModule } from '../modules/promotion/promo.module';
import { TelegramModule } from './telegram.module';

@Module({
  imports: [PromoModule, TelegramModule], // Добавляем TelegramModule сюда
  providers: [CronService],
})
export class CronModule {}
