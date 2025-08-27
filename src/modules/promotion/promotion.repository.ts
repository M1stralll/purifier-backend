import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Promotion } from './entities/promotion.entity';
import { PromotionImage } from './entities/promotion-image.entity';
import { PromoDto } from './dto/promo.dto';

@Injectable()
export class PromotionRepository {
  constructor(
    @InjectRepository(Promotion)
    private readonly promotionRepository: Repository<Promotion>,
    @InjectRepository(PromotionImage)
    private readonly promotionImageRepository: Repository<PromotionImage>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<Promotion[]> {
    return this.promotionRepository.find({
      relations: ['images'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: number): Promise<Promotion | null> {
    return this.promotionRepository.findOne({
      where: { id },
      relations: ['images'],
    });
  }

  async findBySlug(slug: string): Promise<Promotion | null> {
    return this.promotionRepository.findOne({
      where: { slug },
      relations: ['images'],
    });
  }

  async create(promoData: PromoDto): Promise<Promotion> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const promotion = queryRunner.manager.create(Promotion, {
        title: promoData.title,
        slug: promoData.slug,
        description: promoData.description,
        shortDescription: promoData.shortDescription,
        additionalInfo: promoData.additionalInfo,
        banner: promoData.banner,
        startDate: promoData.startDate ? new Date(promoData.startDate) : null,
        endDate: promoData.endDate ? new Date(promoData.endDate) : null,
      });

      const savedPromotion = await queryRunner.manager.save(
        Promotion,
        promotion,
      );

      if (promoData.images && promoData.images.length > 0) {
        const images = promoData.images.map((url, index) =>
          queryRunner.manager.create(PromotionImage, {
            url,
            position: index + 1,
            promotionId: savedPromotion.id,
          }),
        );
        await queryRunner.manager.save(PromotionImage, images);
      }

      await queryRunner.commitTransaction();

      return this.findById(savedPromotion.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(id: number, promoData: PromoDto): Promise<Promotion | null> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const promotion = await queryRunner.manager.findOne(Promotion, {
        where: { id },
      });

      if (!promotion) {
        await queryRunner.rollbackTransaction();
        return null;
      }

      await queryRunner.manager.update(Promotion, id, {
        title: promoData.title,
        slug: promoData.slug,
        description: promoData.description,
        shortDescription: promoData.shortDescription,
        additionalInfo: promoData.additionalInfo,
        banner: promoData.banner,
        startDate: promoData.startDate ? new Date(promoData.startDate) : null,
        endDate: promoData.endDate ? new Date(promoData.endDate) : null,
      });

      await queryRunner.manager.delete(PromotionImage, { promotionId: id });

      if (promoData.images && promoData.images.length > 0) {
        const images = promoData.images.map((url, index) =>
          queryRunner.manager.create(PromotionImage, {
            url,
            position: index + 1,
            promotionId: id,
          }),
        );
        await queryRunner.manager.save(PromotionImage, images);
      }

      await queryRunner.commitTransaction();

      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.promotionRepository.delete(id);
    return result.affected > 0;
  }

  async exists(id: number): Promise<boolean> {
    const count = await this.promotionRepository.count({ where: { id } });
    return count > 0;
  }
}
