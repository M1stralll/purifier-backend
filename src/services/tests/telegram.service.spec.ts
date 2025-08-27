import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { TelegramService } from '../telegram.service';

// Simple mock for Telegraf
const mockTelegram = {
  sendMessage: jest.fn(),
};

const mockBot = {
  telegram: mockTelegram,
};

jest.mock('telegraf', () => ({
  Telegraf: jest.fn(() => mockBot),
}));

describe('TelegramService', () => {
  let service: TelegramService;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    
    mockConfigService.get
      .mockImplementation((key: string) => {
        if (key === 'TELEGRAM_BOT_TOKEN') return 'mock-bot-token';
        if (key === 'TELEGRAM_CHAT_ID') return 'mock-chat-id';
        return undefined;
      });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<TelegramService>(TelegramService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendNotification', () => {
    it('should send notification successfully', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendNotification('Test message');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'mock-chat-id',
        'Test message',
        {
          parse_mode: 'HTML',
          link_preview_options: { is_disabled: true },
        },
      );
      expect(result).toBe(true);
    });

    it('should send notification to custom chat ID', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendNotification('Test message', 'custom-chat');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'custom-chat',
        'Test message',
        expect.any(Object),
      );
      expect(result).toBe(true);
    });

    it('should handle telegram API errors', async () => {
      mockTelegram.sendMessage.mockRejectedValue(new Error('API Error'));

      const result = await service.sendNotification('Test message');

      expect(result).toBe(false);
    });
  });

  describe('sendPromotionAlert', () => {
    it('should send promotion alert with formatted message', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendPromotionAlert('Test Promotion', new Date('2024-12-31'));

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'mock-chat-id',
        expect.stringContaining('🚨'),
        expect.objectContaining({
          parse_mode: 'HTML',
        }),
      );
      expect(result).toBe(true);
    });

    it('should send promotion alert to custom chat', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendPromotionAlert('Test Promotion', new Date('2024-12-31'), 'custom-chat');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'custom-chat',
        expect.stringContaining('🚨'),
        expect.any(Object),
      );
      expect(result).toBe(true);
    });
  });

  describe('sendSystemAlert', () => {
    it('should send system alert with formatted message', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendSystemAlert('System Update', 'Server maintenance completed');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'mock-chat-id',
        expect.stringContaining('⚠️'),
        expect.objectContaining({
          parse_mode: 'HTML',
        }),
      );
      expect(result).toBe(true);
    });
  });

  describe('sendSuccessMessage', () => {
    it('should send success message', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendSuccessMessage('Task Complete', 'All operations successful');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'mock-chat-id',
        expect.stringContaining('✅'),
        expect.any(Object),
      );
      expect(result).toBe(true);
    });
  });

  describe('sendErrorAlert', () => {
    it('should send error alert', async () => {
      mockTelegram.sendMessage.mockResolvedValue({});

      const result = await service.sendErrorAlert('Database connection failed', 'User Service');

      expect(mockTelegram.sendMessage).toHaveBeenCalledWith(
        'mock-chat-id',
        expect.stringContaining('❌'),
        expect.any(Object),
      );
      expect(result).toBe(true);
    });
  });

  describe('initialization without credentials', () => {
    it('should handle missing bot token', async () => {
      const mockConfigNoToken = {
        get: jest.fn().mockImplementation((key: string) => {
          if (key === 'TELEGRAM_BOT_TOKEN') return undefined;
          if (key === 'TELEGRAM_CHAT_ID') return 'mock-chat-id';
          return undefined;
        }),
      };

      const module = await Test.createTestingModule({
        providers: [
          TelegramService,
          {
            provide: ConfigService,
            useValue: mockConfigNoToken,
          },
        ],
      }).compile();

      const serviceWithoutToken = module.get<TelegramService>(TelegramService);
      const result = await serviceWithoutToken.sendNotification('test');

      expect(result).toBe(false);
    });
  });
});