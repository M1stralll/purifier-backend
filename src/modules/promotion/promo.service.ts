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

  async getPromosEndingSoon() {
    const currentDate = new Date();

    // Устанавливаем конец текущего дня
    const endOfDay = new Date(currentDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Устанавливаем дату через 24 часа
    const dateIn24Hours = new Date(currentDate);
    dateIn24Hours.setHours(currentDate.getHours() + 24);

    // Логирование для отладки
    console.log(
      'Промоакции, которые заканчиваются с:',
      currentDate.toISOString(),
      'по:',
      dateIn24Hours.toISOString(),
    );

    return this.promoRepository.getPromosEndingSoon(currentDate, dateIn24Hours);
  }
}
