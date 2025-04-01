import { Injectable, NotFoundException } from '@nestjs/common';
import PromoRepository from './promo.repository';
import { ProductDto } from '../products/dto/product.dto';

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
  async create(dto: ProductDto) {
    return this.promoRepository.create(dto);
  }

  // Обновить акцию
  async update(slug: string, dto: ProductDto) {
    const existing = await this.getBySlug(slug);
    return this.promoRepository.update(existing.id, dto);
  }

  // Удалить акцию
  async delete(slug: string) {
    const existing = await this.getBySlug(slug);
    return this.promoRepository.delete(existing.id);
  }
}
