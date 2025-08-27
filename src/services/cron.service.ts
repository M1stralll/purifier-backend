import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cron from 'node-cron';
import { TelegramService } from './telegram.service';
import { PromoService } from '../modules/promotion/promo.service';

@Injectable()
export class CronService implements OnModuleInit {
  private readonly logger = new Logger(CronService.name);
  private cronJob: cron.ScheduledTask;

  constructor(
    private readonly promoService: PromoService,
    private readonly telegramService: TelegramService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit() {
    const cronEnabled = this.configService.get<boolean>('CRON_ENABLED', true);
    if (cronEnabled) {
      this.startCronJob();
    } else {
      this.logger.log('Cron job disabled via configuration');
    }
  }

  startCronJob() {
    const cronSchedule = this.configService.get<string>(
      'CRON_SCHEDULE',
      '0 21 * * *',
    );

    this.logger.log(`Starting cron job with schedule: ${cronSchedule}`);

    this.cronJob = cron.schedule(
      cronSchedule,
      async () => {
        await this.checkExpiringPromotions();
      },
      {
        timezone: 'Europe/Moscow',
      },
    );
  }

  private async checkExpiringPromotions(): Promise<void> {
    try {
      this.logger.log('Checking for expiring promotions...');

      const expiredPromos = await this.promoService.getPromosEndingSoon();

      this.logger.log(`Found ${expiredPromos.length} promotions ending soon`);

      if (expiredPromos.length === 0) {
        this.logger.log('No promotions require notifications');
        return;
      }

      const notifications = expiredPromos.map(async (promo) => {
        this.logger.log(`Sending notification for promotion: ${promo.title}`);

        const success = await this.telegramService.sendPromotionAlert(
          promo.title,
          new Date(promo.endDate),
        );

        if (!success) {
          this.logger.warn(
            `Failed to send notification for promotion: ${promo.title}`,
          );
        }

        return success;
      });

      const results = await Promise.all(notifications);
      const successCount = results.filter(Boolean).length;

      this.logger.log(
        `Sent ${successCount}/${expiredPromos.length} notifications successfully`,
      );

      // Отправляем отчет об успешной работе
      if (successCount > 0) {
        await this.telegramService.sendSuccessMessage(
          'Уведомления об акциях отправлены',
          `Успешно отправлено ${successCount} из ${expiredPromos.length} уведомлений`,
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error('Error checking expiring promotions', error);

      // Отправляем уведомление об ошибке
      await this.telegramService.sendErrorAlert(
        errorMessage,
        'Cron Job - проверка акций',
      );
    }
  }

  stopCronJob(): void {
    if (this.cronJob) {
      this.cronJob.stop();
      this.logger.log('Cron job stopped');
    }
  }

  getStatus(): { running: boolean; schedule?: string } {
    return {
      running: !!this.cronJob,
      schedule: this.configService.get<string>('CRON_SCHEDULE', '0 21 * * *'),
    };
  }
}
