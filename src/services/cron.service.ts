import { Injectable, OnModuleInit } from '@nestjs/common';
import cron from 'node-cron';
import { TelegramService } from './telegram.service';
import { PromoService } from '../modules/promotion/promo.service';

@Injectable()
export class CronService implements OnModuleInit {
  constructor(
    private readonly promoService: PromoService,
    private readonly telegramService: TelegramService,
  ) {}

  // Этот метод будет вызван при старте приложения
  onModuleInit() {
    this.startCronJob();
  }

  startCronJob() {
    console.log('Запуск крон');
    cron.schedule('*/15 * * * *', async () => {
      console.log('Проверка акций на истечение срока...');
      const expiredPromos = await this.promoService.getPromosEndingSoon();

      // Логируем, сколько акций было найдено
      console.log(
        `Найдено акций, заканчивающихся скоро: ${expiredPromos.length}`,
      );

      if (expiredPromos.length > 0) {
        for (const promo of expiredPromos) {
          console.log(`Отправка уведомления для акции: ${promo.title}`);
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
