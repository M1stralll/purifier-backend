import { Injectable, NotFoundException } from '@nestjs/common';
import { NewsDto } from './dto/news.dto';
import NewsRepository from './news.repository';

@Injectable()
export class NewsService {
  constructor(private readonly newsRepository: NewsRepository) {}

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
    const result = await this.newsRepository.get({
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

  async getBySlug(slug: string) {
    const promo = await this.newsRepository.getBySlug(slug);
    if (!promo) {
      throw new NotFoundException('Акция не найдена');
    }
    return promo;
  }

  async create(dto: NewsDto) {
    return this.newsRepository.create(dto);
  }

  async update(id: number, dto: NewsDto) {
    return this.newsRepository.update(id, dto);
  }

  async delete(id: number) {
    return this.newsRepository.delete(id);
  }
}
