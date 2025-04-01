import fetch, { Response } from 'node-fetch';
import { Injectable } from '@nestjs/common';

const telegramUrl = `https://api.telegram.org/bot8044262312:AAGdjCsK_B3FGmvZSWnYpuWzo1LfO0zv5IU/`;

@Injectable()
export class TelegramService {
  async sendNotification(text: string): Promise<void> {
    try {
      const response: Response = await fetch(`${telegramUrl}sendMessage`, {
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
