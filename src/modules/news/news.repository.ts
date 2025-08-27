import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { FilesService } from '../files/files.service';
import { NewsDto } from './dto/news.dto';
import { News } from './entities/news.entity';
import { NewsImage } from './entities/news-image.entity';

@Injectable()
export class NewsRepository {
  constructor(
    @InjectRepository(News)
    private readonly newsRepository: Repository<News>,
    @InjectRepository(NewsImage)
    private readonly newsImageRepository: Repository<NewsImage>,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => FilesService))
    private readonly filesService: FilesService,
  ) {}

  /**
   * Find all news (basic)
   */
  async findAll(): Promise<News[]> {
    return this.newsRepository.find({
      relations: ['images'],
      order: {
        createDate: 'DESC',
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Find news by ID
   */
  async findById(id: number): Promise<News | null> {
    return this.newsRepository.findOne({
      where: { id },
      relations: ['images'],
      order: {
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Find news by slug
   */
  async findBySlug(slug: string): Promise<News | null> {
    return this.newsRepository.findOne({
      where: { slug },
      relations: ['images'],
      order: {
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Create news with images
   */
  async create(newsData: NewsDto): Promise<News> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create news entity
      const news = this.newsRepository.create({
        title: newsData.title,
        description: newsData.description,
        createDate: new Date(newsData.createDate),
        withCatalogButton: newsData.withCatalogButton,
        slug: newsData.slug,
        shortDescription: newsData.shortDescription,
      });

      const savedNews = await queryRunner.manager.save(news);

      // Add images if provided
      if (newsData.images && newsData.images.length > 0) {
        const newsImages = newsData.images.map((image, index) => {
          const cleanUrl = image.replace(`${domain}/`, '');
          return this.newsImageRepository.create({
            url: cleanUrl,
            position: index + 1,
            newsId: savedNews.id,
          });
        });

        await queryRunner.manager.save(newsImages);
        savedNews.images = newsImages;
      }

      await queryRunner.commitTransaction();
      return savedNews;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update news with images
   */
  async update(id: number, updateData: NewsDto): Promise<News | null> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Check if news exists
      const news = await queryRunner.manager.findOne(News, {
        where: { id },
        relations: ['images'],
      });

      if (!news) {
        return null;
      }

      // Update news fields
      if (updateData.title !== undefined) news.title = updateData.title;
      if (updateData.description !== undefined)
        news.description = updateData.description;
      if (updateData.createDate !== undefined)
        news.createDate = new Date(updateData.createDate);
      if (updateData.withCatalogButton !== undefined)
        news.withCatalogButton = updateData.withCatalogButton;
      if (updateData.slug !== undefined) news.slug = updateData.slug;
      if (updateData.shortDescription !== undefined)
        news.shortDescription = updateData.shortDescription;

      await queryRunner.manager.save(news);

      // Handle images update
      if (updateData.images !== undefined) {
        const currentImages = news.images || [];
        const currentUrls = currentImages.map((img) => img.url);

        const targetImages =
          updateData.images === null ? [] : updateData.images || [];

        const cleanTarget = targetImages.map((url) =>
          url.replace(`${domain}/`, ''),
        );

        const toAdd = cleanTarget.filter((url) => !currentUrls.includes(url));
        const toRemove = currentUrls.filter(
          (url) => !cleanTarget.includes(url),
        );

        // Remove old images
        if (toRemove.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(NewsImage)
            .where('newsId = :id', { id })
            .andWhere('url IN (:...urls)', { urls: toRemove })
            .execute();
        }

        // Add new images
        if (toAdd.length > 0) {
          const newImages = toAdd.map((url, index) =>
            this.newsImageRepository.create({
              url,
              position: currentImages.length + index + 1,
              newsId: id,
            }),
          );
          await queryRunner.manager.save(newImages);
        }

        // Update positions
        const allImages = await queryRunner.manager.find(NewsImage, {
          where: { newsId: id },
        });

        for (let i = 0; i < cleanTarget.length; i++) {
          const image = allImages.find((img) => img.url === cleanTarget[i]);
          if (image) {
            image.position = i + 1;
            await queryRunner.manager.save(image);
          }
        }

        news.images = await queryRunner.manager.find(NewsImage, {
          where: { newsId: id },
          order: { position: 'ASC' },
        });
      }

      await queryRunner.commitTransaction();
      return news;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete news with images
   */
  async delete(id: number): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get news with images
      const news = await queryRunner.manager.findOne(News, {
        where: { id },
        relations: ['images'],
      });

      if (!news) {
        return false;
      }

      // Delete files from storage
      for (const image of news.images || []) {
        const fileKey = image.url.split('/').pop();
        if (fileKey) {
          await this.filesService.deleteFile(fileKey);
        }
      }

      // Delete news (cascade will handle images)
      await queryRunner.manager.remove(news);

      await queryRunner.commitTransaction();
      return true;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

export default NewsRepository;