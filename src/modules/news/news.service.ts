import { Injectable, NotFoundException } from '@nestjs/common';
import { NewsDto } from './dto/news.dto';
import NewsRepository from './news.repository';
import { NewsQueryRepository } from './news-query.repository';

@Injectable()
export class NewsService {
  constructor(
    private readonly newsRepository: NewsRepository,
    private readonly newsQueryRepository: NewsQueryRepository,
  ) {}

  async getAll({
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
    const result = await this.newsQueryRepository.findAllWithImages({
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
    const news = await this.newsQueryRepository.findBySlugWithImages(slug);
    if (!news) {
      throw new NotFoundException('News not found');
    }
    return news;
  }

  async create(dto: NewsDto) {
    const news = await this.newsRepository.create(dto);
    return { success: true, id: news.id };
  }

  async update(id: number, dto: NewsDto) {
    const news = await this.newsRepository.update(id, dto);
    if (!news) {
      throw new NotFoundException('News not found');
    }
    return { success: true };
  }

  async delete(id: number) {
    const deleted = await this.newsRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException('News not found');
    }
  }

  async searchNews(searchTerm: string) {
    if (!searchTerm || searchTerm.trim() === '') {
      return this.newsRepository.findAll();
    }
    return this.newsQueryRepository.search(searchTerm);
  }

  async getLatestNews(limit = 5) {
    return this.newsQueryRepository.getLatestNews(limit);
  }

  async getNewsWithCatalogButton() {
    return this.newsQueryRepository.getNewsWithCatalogButton();
  }

  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    const exists = await this.newsQueryRepository.checkSlugExists(
      slug,
      excludeId,
    );
    return !exists;
  }
}