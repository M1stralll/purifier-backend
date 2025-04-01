import { Injectable, NotFoundException } from '@nestjs/common';
import PromoRepository from './promo.repository';
import { PromoDto } from './dto/promo.dto';

@Injectable()
export class PromoService {
  constructor(private readonly promoRepository: PromoRepository) {}

  // Получить все акции (с пагинацией)
  async getAll({
    orderBy = 'createdAt',
    sort = 'DESC',
    page = 1,
    limit = 12,
  }: {
    orderBy?: string;
    sort?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }) {
    const result = await this.promoRepository.get({
      orderBy,
      sort,
      page,
      limit,
    });

    return {
      items: result.items,
      totalCount: result.totalCount,
      next: result.hasNext ? page + 1 : null,
    };
  }

  // Получить акцию по slug
  async getBySlug(slug: string) {
    const promo = await this.promoRepository.getBySlug(slug);
    if (!promo) {
      throw new NotFoundException('Акция не найдена');
    }
    return promo;
  }

  // Создать акцию
  async create(dto: PromoDto) {
    return this.promoRepository.create(dto);
  }

  // Обновить акцию
  async update(id: number, dto: PromoDto) {
    return this.promoRepository.update(id, dto);
  }

  // Удалить акцию
  async delete(id: number) {
    return this.promoRepository.delete(id);
  }

  async getExpiredPromos() {
    const currentDate = new Date();

    // Переводим текущую дату и дату завтрашнего дня в UTC
    const tomorrow = new Date(currentDate);
    tomorrow.setDate(currentDate.getDate() + 1);

    // Устанавливаем время на 00:00:00 для начала завтрашнего дня в UTC
    tomorrow.setHours(0, 0, 0, 0);

    // Создаем дату начала сегодняшнего дня (чтобы проверить акции до завтрашнего дня)
    const startOfDay = new Date(currentDate);
    startOfDay.setHours(0, 0, 0, 0);

    // Подготавливаем запрос для акций, которые заканчиваются завтра
    return this.promoRepository.getPromosEndingTomorrow(startOfDay, tomorrow);
  }
}
