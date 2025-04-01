import cron from 'node-cron';
import { Injectable } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { PromoService } from '../modules/promotion/promo.service';

@Injectable()
export class CronService {
  constructor(
    private readonly promoService: PromoService,
    private readonly telegramService: TelegramService,
  ) {}

  startCronJob() {
    console.log('Запуск крон');
    cron.schedule('30 9 * * *', async () => {
      console.log('Проверка акций на истечение срока...');
      const expiredPromos = await this.promoService.getExpiredPromos();

      if (expiredPromos.length > 0) {
        for (const promo of expiredPromos) {
          await this.telegramService.sendNotification(
            `Акция "${promo.title}" скоро закончится!`,
          );
        }
      } else {
        console.log('Нет акций для отправки уведомлений.');
      }
    });
  }
}
