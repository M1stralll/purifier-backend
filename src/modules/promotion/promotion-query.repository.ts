import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Promotion } from './entities/promotion.entity';
import { ORDER } from '../../utils/orderParams';

export interface PromotionQueryFilters {
  orderBy?: string;
  sort?: ORDER;
  page?: number;
  limit?: number;
}

export interface PromotionWithImages extends Omit<Promotion, 'images'> {
  images: string[];
}

export interface PromotionQueryResult {
  items: PromotionWithImages[];
  totalCount: number;
  hasNext: boolean;
}

@Injectable()
export class PromotionQueryRepository {
  constructor(
    @InjectRepository(Promotion)
    private readonly promotionRepository: Repository<Promotion>,
    private readonly configService: ConfigService,
  ) {}

  async findWithPagination(
    filters: PromotionQueryFilters,
  ): Promise<PromotionQueryResult> {
    const {
      orderBy = 'createdAt',
      sort = ORDER.DESC,
      page = 1,
      limit = 12,
    } = filters;

    const offset = (page - 1) * limit;
    const allowedOrderFields = [
      'startDate',
      'endDate',
      'id',
      'createdAt',
      'title',
    ];
    const safeOrderBy = allowedOrderFields.includes(orderBy)
      ? orderBy
      : 'createdAt';

    const queryBuilder = this.promotionRepository
      .createQueryBuilder('promotion')
      .leftJoinAndSelect('promotion.images', 'images')
      .orderBy(`promotion.${safeOrderBy}`, sort)
      .skip(offset)
      .take(limit + 1);

    const items = await queryBuilder.getMany();
    const hasNext = items.length > limit;

    if (hasNext) {
      items.pop();
    }

    const totalCountQuery = this.promotionRepository
      .createQueryBuilder('promotion')
      .select('COUNT(promotion.id)', 'count');

    const totalCountResult = await totalCountQuery.getRawOne();
    const totalCount = parseInt(totalCountResult.count, 10);

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE') || '';

    const transformedItems = items.map((promotion) => ({
      ...promotion,
      banner: promotion.banner ? `${domain}${promotion.banner}` : null,
      images: promotion.images
        .sort((a, b) => a.position - b.position)
        .map((img) => `${domain}${img.url}`),
    }));

    return {
      items: transformedItems,
      totalCount,
      hasNext,
    };
  }

  async findBySlugWithDetails(
    slug: string,
  ): Promise<PromotionWithImages | null> {
    const promotion = await this.promotionRepository
      .createQueryBuilder('promotion')
      .leftJoinAndSelect('promotion.images', 'images')
      .where('promotion.slug = :slug', { slug })
      .getOne();

    if (!promotion) {
      return null;
    }

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE') || '';

    return {
      ...promotion,
      banner: promotion.banner ? `${domain}${promotion.banner}` : null,
      images: promotion.images
        .sort((a, b) => a.position - b.position)
        .map((img) => `${domain}${img.url}`),
    } as PromotionWithImages;
  }

  async findPromosEndingSoon(
    startDate: Date,
    endDate: Date,
  ): Promise<Promotion[]> {
    return this.promotionRepository
      .createQueryBuilder('promotion')
      .leftJoinAndSelect('promotion.images', 'images')
      .where('promotion.endDate BETWEEN :startDate AND :endDate', {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      })
      .orderBy('promotion.endDate', 'ASC')
      .getMany();
  }

  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.promotionRepository
      .createQueryBuilder('promotion')
      .where('promotion.slug = :slug', { slug });

    if (excludeId) {
      queryBuilder.andWhere('promotion.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }
}
