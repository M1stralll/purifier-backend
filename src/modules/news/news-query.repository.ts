import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { News } from './entities/news.entity';

@Injectable()
export class NewsQueryRepository {
  constructor(
    @InjectRepository(News)
    private readonly newsRepository: Repository<News>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Find all news with pagination and sorting
   */
  async findAllWithImages({
    orderBy = 'createDate',
    sort = 'DESC',
    page = 1,
    limit = 12,
  }: {
    orderBy?: string;
    sort?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }) {
    const skip = (page - 1) * limit;
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const allowedOrderFields = ['createDate', 'id'];
    const safeOrderBy = allowedOrderFields.includes(orderBy)
      ? orderBy
      : 'createDate';

    const queryBuilder = this.newsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.images', 'images')
      .orderBy(`news.${safeOrderBy}`, sort)
      .addOrderBy('images.position', 'ASC')
      .skip(skip)
      .take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    // Transform images URLs
    const itemsWithFullUrls = items.map((news) => ({
      ...news,
      images: news.images?.map((img) => `${domain}/${img.url}`) || [],
    }));

    return {
      items: itemsWithFullUrls,
      totalCount: total,
      hasNext: skip + items.length < total,
    };
  }

  /**
   * Find news by slug with images
   */
  async findBySlugWithImages(slug: string) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const news = await this.newsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.images', 'images')
      .where('news.slug = :slug', { slug })
      .orderBy('images.position', 'ASC')
      .getOne();

    if (!news) {
      return null;
    }

    // Transform image URLs
    return {
      ...news,
      images:
        news.images?.map((img) => ({
          ...img,
          url: `${domain}/${img.url}`,
        })) || [],
    };
  }

  /**
   * Search news by title or description
   */
  async search(searchTerm: string) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const query = this.newsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.images', 'images')
      .where(
        'LOWER(news.title) LIKE LOWER(:search) OR LOWER(news.description) LIKE LOWER(:search)',
        { search: `%${searchTerm}%` },
      )
      .orderBy('news.createDate', 'DESC')
      .addOrderBy('images.position', 'ASC');

    const results = await query.getMany();

    // Transform image URLs
    return results.map((news) => ({
      ...news,
      images: news.images?.map((img) => `${domain}/${img.url}`) || [],
    }));
  }

  /**
   * Get latest news
   */
  async getLatestNews(limit = 5) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const news = await this.newsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.images', 'images')
      .orderBy('news.createDate', 'DESC')
      .addOrderBy('images.position', 'ASC')
      .limit(limit)
      .getMany();

    // Transform image URLs
    return news.map((item) => ({
      ...item,
      images: item.images?.map((img) => `${domain}/${img.url}`) || [],
    }));
  }

  /**
   * Count news by date range
   */
  async countByDateRange(startDate: Date, endDate: Date): Promise<number> {
    return this.newsRepository
      .createQueryBuilder('news')
      .where('news.createDate BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .getCount();
  }

  /**
   * Get news with catalog button enabled
   */
  async getNewsWithCatalogButton() {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const news = await this.newsRepository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.images', 'images')
      .where('news.withCatalogButton = :enabled', { enabled: true })
      .orderBy('news.createDate', 'DESC')
      .addOrderBy('images.position', 'ASC')
      .getMany();

    // Transform image URLs
    return news.map((item) => ({
      ...item,
      images: item.images?.map((img) => `${domain}/${img.url}`) || [],
    }));
  }

  /**
   * Check if slug exists
   */
  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    const query = this.newsRepository
      .createQueryBuilder('news')
      .where('news.slug = :slug', { slug });

    if (excludeId) {
      query.andWhere('news.id != :id', { id: excludeId });
    }

    const count = await query.getCount();
    return count > 0;
  }
}