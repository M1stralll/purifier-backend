import { Injectable, NotFoundException } from '@nestjs/common';
import { PromotionRepository } from './promotion.repository';
import { PromotionQueryRepository } from './promotion-query.repository';
import { PromoDto, GetPromotionsQuery } from './dto/promo.dto';

@Injectable()
export class PromoService {
  constructor(
    private readonly promotionRepository: PromotionRepository,
    private readonly promotionQueryRepository: PromotionQueryRepository,
  ) {}

  async getAll(filters: GetPromotionsQuery) {
    const result = await this.promotionQueryRepository.findWithPagination(
      filters,
    );

    return {
      items: result.items,
      totalCount: result.totalCount,
      next: result.hasNext ? filters.page + 1 : null,
    };
  }

  async getBySlug(slug: string) {
    const promotion = await this.promotionQueryRepository.findBySlugWithDetails(
      slug,
    );
    if (!promotion) {
      throw new NotFoundException(`Promotion with slug "${slug}" not found`);
    }
    return promotion;
  }

  async create(dto: PromoDto) {
    const slugExists = await this.promotionQueryRepository.checkSlugExists(
      dto.slug,
    );
    if (slugExists) {
      throw new NotFoundException(
        `Promotion with slug "${dto.slug}" already exists`,
      );
    }

    return this.promotionRepository.create(dto);
  }

  async update(id: number, dto: PromoDto) {
    const slugExists = await this.promotionQueryRepository.checkSlugExists(
      dto.slug,
      id,
    );
    if (slugExists) {
      throw new NotFoundException(
        `Promotion with slug "${dto.slug}" already exists`,
      );
    }

    const promotion = await this.promotionRepository.update(id, dto);
    if (!promotion) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }
    return promotion;
  }

  async delete(id: number) {
    const deleted = await this.promotionRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }
  }

  async getPromosEndingSoon() {
    const currentDate = new Date();
    const dateIn24Hours = new Date(currentDate);
    dateIn24Hours.setHours(currentDate.getHours() + 24);

    return this.promotionQueryRepository.findPromosEndingSoon(
      currentDate,
      dateIn24Hours,
    );
  }
}
