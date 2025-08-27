import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { CronService } from '../cron.service';
import { TelegramService } from '../telegram.service';
import { PromoService } from '../../modules/promotion/promo.service';
import cron from 'node-cron';

jest.mock('node-cron');

describe('CronService', () => {
  let service: CronService;
  let configService: ConfigService;
  let telegramService: TelegramService;
  let promoService: PromoService;
  let mockScheduledTask: any;

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockTelegramService = {
    sendPromotionAlert: jest.fn(),
    sendNotification: jest.fn(),
    sendSuccessMessage: jest.fn(),
    sendErrorAlert: jest.fn(),
  };

  const mockPromoService = {
    getPromosEndingSoon: jest.fn(),
  };

  beforeEach(async () => {
    mockScheduledTask = {
      running: false,
      stop: jest.fn(),
    };

    (cron.schedule as jest.Mock).mockReturnValue(mockScheduledTask);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CronService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: TelegramService,
          useValue: mockTelegramService,
        },
        {
          provide: PromoService,
          useValue: mockPromoService,
        },
      ],
    }).compile();

    service = module.get<CronService>(CronService);
    configService = module.get<ConfigService>(ConfigService);
    telegramService = module.get<TelegramService>(TelegramService);
    promoService = module.get<PromoService>(PromoService);

    jest.clearAllMocks();
  });

  describe('onModuleInit', () => {
    it('should start cron job when enabled', () => {
      mockConfigService.get.mockReturnValue(true);
      jest.spyOn(service, 'startCronJob');

      service.onModuleInit();

      expect(service.startCronJob).toHaveBeenCalled();
    });

    it('should not start cron job when disabled', () => {
      mockConfigService.get.mockReturnValue(false);
      jest.spyOn(service, 'startCronJob');

      service.onModuleInit();

      expect(service.startCronJob).not.toHaveBeenCalled();
    });
  });

  describe('startCronJob', () => {
    it('should create cron job with default schedule', () => {
      mockConfigService.get.mockReturnValue('0 21 * * *');

      service.startCronJob();

      expect(cron.schedule).toHaveBeenCalledWith(
        '0 21 * * *',
        expect.any(Function),
        {
          timezone: 'Europe/Moscow',
        },
      );
    });

    it('should create cron job with custom schedule', () => {
      mockConfigService.get.mockReturnValue('0 9 * * *');

      service.startCronJob();

      expect(cron.schedule).toHaveBeenCalledWith(
        '0 9 * * *',
        expect.any(Function),
        {
          timezone: 'Europe/Moscow',
        },
      );
    });
  });

  describe('checkExpiringPromotions', () => {
    it('should handle no expiring promotions', async () => {
      mockPromoService.getPromosEndingSoon.mockResolvedValue([]);

      // Call the private method through reflection for testing
      await service['checkExpiringPromotions']();

      expect(promoService.getPromosEndingSoon).toHaveBeenCalled();
      expect(telegramService.sendPromotionAlert).not.toHaveBeenCalled();
    });

    it('should send notifications for expiring promotions and success report', async () => {
      const mockPromotions = [
        { title: 'Promo 1', endDate: '2024-12-31' },
        { title: 'Promo 2', endDate: '2024-12-30' },
      ];
      
      mockPromoService.getPromosEndingSoon.mockResolvedValue(mockPromotions);
      mockTelegramService.sendPromotionAlert.mockResolvedValue(true);
      mockTelegramService.sendSuccessMessage.mockResolvedValue(true);

      await service['checkExpiringPromotions']();

      expect(promoService.getPromosEndingSoon).toHaveBeenCalled();
      expect(telegramService.sendPromotionAlert).toHaveBeenCalledTimes(2);
      expect(telegramService.sendPromotionAlert).toHaveBeenCalledWith(
        'Promo 1',
        new Date('2024-12-31'),
      );
      expect(telegramService.sendPromotionAlert).toHaveBeenCalledWith(
        'Promo 2',
        new Date('2024-12-30'),
      );
      expect(telegramService.sendSuccessMessage).toHaveBeenCalledWith(
        'Уведомления об акциях отправлены',
        'Успешно отправлено 2 из 2 уведомлений'
      );
    });

    it('should handle telegram service errors gracefully', async () => {
      const mockPromotions = [{ title: 'Promo 1', endDate: '2024-12-31' }];
      
      mockPromoService.getPromosEndingSoon.mockResolvedValue(mockPromotions);
      mockTelegramService.sendPromotionAlert.mockResolvedValue(false);

      await service['checkExpiringPromotions']();

      expect(promoService.getPromosEndingSoon).toHaveBeenCalled();
      expect(telegramService.sendPromotionAlert).toHaveBeenCalledTimes(1);
    });

    it('should handle promo service errors and send error alert', async () => {
      mockPromoService.getPromosEndingSoon.mockRejectedValue(
        new Error('Database error'),
      );
      mockTelegramService.sendErrorAlert.mockResolvedValue(true);

      await service['checkExpiringPromotions']();

      expect(promoService.getPromosEndingSoon).toHaveBeenCalled();
      expect(telegramService.sendPromotionAlert).not.toHaveBeenCalled();
      expect(telegramService.sendErrorAlert).toHaveBeenCalledWith(
        'Database error',
        'Cron Job - проверка акций'
      );
    });
  });

  describe('stopCronJob', () => {
    it('should stop existing cron job', () => {
      service['cronJob'] = mockScheduledTask;

      service.stopCronJob();

      expect(mockScheduledTask.stop).toHaveBeenCalled();
    });

    it('should handle case when no cron job exists', () => {
      service['cronJob'] = undefined;

      expect(() => service.stopCronJob()).not.toThrow();
    });
  });

  describe('getStatus', () => {
    it('should return status when cron job exists', () => {
      service['cronJob'] = mockScheduledTask;
      mockConfigService.get.mockReturnValue('0 21 * * *');

      const status = service.getStatus();

      expect(status).toEqual({
        running: true,
        schedule: '0 21 * * *',
      });
    });

    it('should return status when cron job is not running', () => {
      mockConfigService.get.mockReturnValue('0 21 * * *');

      const status = service.getStatus();

      expect(status).toEqual({
        running: false,
        schedule: '0 21 * * *',
      });
    });
  });
});