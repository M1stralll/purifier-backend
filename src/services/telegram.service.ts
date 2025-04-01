import { Injectable } from '@nestjs/common';

const telegramUrl = `https://api.telegram.org/bot8044262312:AAGdjCsK_B3FGmvZSWnYpuWzo1LfO0zv5IU/`;

@Injectable()
export class TelegramService {
  private fetch: typeof import('node-fetch').default;

  constructor() {
    this.init();
  }

  // Асинхронная функция для инициализации
  private async init() {
    const { default: fetch } = await import('node-fetch'); // Динамический импорт
    this.fetch = fetch;
  }

  // Метод для отправки уведомлений
  async sendNotification(text: string): Promise<void> {
    try {
      const response = await this.fetch(`${telegramUrl}sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: '-1002264825050',
          text,
        }),
      });

      const data = await response.json();
      if (data) {
        console.log(`Уведомление отправлено: ${text}`);
      }
    } catch (error) {
      console.error('Ошибка при отправке уведомления в Telegram:', error);
    }
  }
}
