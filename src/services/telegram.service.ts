import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf } from 'telegraf';
import { TelegramMessage } from './interfaces/telegram.interface';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly bot: Telegraf;
  private readonly defaultChatId: string;

  constructor(private readonly configService: ConfigService) {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    this.defaultChatId = this.configService.get<string>('TELEGRAM_CHAT_ID');

    if (!botToken || !this.defaultChatId) {
      this.logger.warn(
        'Telegram credentials not provided in environment variables',
      );
      return;
    }

    this.bot = new Telegraf(botToken);
    this.logger.log('Telegram service initialized');
  }

  async sendNotification(text: string, chatId?: string): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn('Telegram bot not initialized');
      return false;
    }

    try {
      const targetChatId = chatId || this.defaultChatId;

      await this.bot.telegram.sendMessage(targetChatId, text, {
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
      });

      this.logger.log(
        `Notification sent successfully: ${text.substring(0, 50)}...`,
      );
      return true;
    } catch (error) {
      this.logger.error('Failed to send Telegram notification', {
        error: error instanceof Error ? error.message : 'Unknown error',
        text: text.substring(0, 50),
      });
      return false;
    }
  }

  async sendFormattedMessage(message: TelegramMessage): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn('Telegram bot not initialized');
      return false;
    }

    try {
      const chatId = message.chatId || this.defaultChatId;

      await this.bot.telegram.sendMessage(chatId, message.text, {
        parse_mode: message.parseMode || 'HTML',
        link_preview_options: {
          is_disabled: message.disableWebPagePreview ?? true,
        },
      });

      this.logger.log('Formatted message sent successfully');
      return true;
    } catch (error) {
      this.logger.error('Failed to send formatted Telegram message', {
        error: error instanceof Error ? error.message : 'Unknown error',
        chatId: message.chatId,
      });
      return false;
    }
  }

  async sendPromotionAlert(
    promotionTitle: string,
    expiryDate: Date,
    chatId?: string,
  ): Promise<boolean> {
    const formattedDate = expiryDate.toLocaleDateString('ru-RU');
    const messageText = `
🚨 <b>Внимание! Акция заканчивается</b>

📢 <b>${promotionTitle}</b>
📅 Дата окончания: ${formattedDate}

⏰ Не упустите возможность воспользоваться выгодным предложением!
    `.trim();

    return this.sendFormattedMessage({
      text: messageText,
      chatId,
      parseMode: 'HTML',
      disableWebPagePreview: true,
    });
  }

  async sendSystemAlert(
    title: string,
    message: string,
    chatId?: string,
  ): Promise<boolean> {
    const messageText = `
⚠️ <b>Системное уведомление</b>

<b>${title}</b>

${message}

<i>Время: ${new Date().toLocaleString('ru-RU')}</i>
    `.trim();

    return this.sendFormattedMessage({
      text: messageText,
      chatId,
      parseMode: 'HTML',
      disableWebPagePreview: true,
    });
  }

  async sendSuccessMessage(
    title: string,
    details: string,
    chatId?: string,
  ): Promise<boolean> {
    const messageText = `
✅ <b>${title}</b>

${details}
    `.trim();

    return this.sendFormattedMessage({
      text: messageText,
      chatId,
      parseMode: 'HTML',
      disableWebPagePreview: true,
    });
  }

  async sendErrorAlert(
    error: string,
    context: string,
    chatId?: string,
  ): Promise<boolean> {
    const messageText = `
❌ <b>Ошибка в системе</b>

<b>Контекст:</b> ${context}
<b>Ошибка:</b> ${error}

<i>Время: ${new Date().toLocaleString('ru-RU')}</i>
    `.trim();

    return this.sendFormattedMessage({
      text: messageText,
      chatId,
      parseMode: 'HTML',
      disableWebPagePreview: true,
    });
  }
}
