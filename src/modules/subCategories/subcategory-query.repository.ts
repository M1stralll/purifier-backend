import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { SubCategory } from './entities/subcategory.entity';

@Injectable()
export class SubCategoryQueryRepository {
  constructor(
    @InjectRepository(SubCategory)
    private readonly subCategoryRepository: Repository<SubCategory>,
    private readonly configService: ConfigService,
  ) {}

  async findAllWithDetails(): Promise<SubCategory[]> {
    const subCategories = await this.subCategoryRepository.find({
      relations: ['category'],
      order: { title: 'ASC' },
    });

    return this.transformImageUrls(subCategories);
  }

  async findByIdWithDetails(id: number): Promise<SubCategory | null> {
    const subCategory = await this.subCategoryRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!subCategory) {
      return null;
    }

    return this.transformImageUrl(subCategory);
  }

  async findBySlugWithDetails(slug: string): Promise<SubCategory | null> {
    const subCategory = await this.subCategoryRepository.findOne({
      where: { slug },
      relations: ['category'],
    });

    if (!subCategory) {
      return null;
    }

    return this.transformImageUrl(subCategory);
  }

  async findByCategoryId(categoryId: number): Promise<SubCategory[]> {
    const subCategories = await this.subCategoryRepository.find({
      where: { categoryId },
      relations: ['category'],
      order: { title: 'ASC' },
    });

    return this.transformImageUrls(subCategories);
  }

  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.subCategoryRepository
      .createQueryBuilder('subCategory')
      .where('subCategory.slug = :slug', { slug });

    if (excludeId) {
      queryBuilder.andWhere('subCategory.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  async search(searchTerm: string): Promise<SubCategory[]> {
    const subCategories = await this.subCategoryRepository
      .createQueryBuilder('subCategory')
      .leftJoinAndSelect('subCategory.category', 'category')
      .where('subCategory.title ILIKE :search', { search: `%${searchTerm}%` })
      .orWhere('subCategory.description ILIKE :search', { search: `%${searchTerm}%` })
      .orderBy('subCategory.title', 'ASC')
      .getMany();

    return this.transformImageUrls(subCategories);
  }

  private transformImageUrl(subCategory: SubCategory): SubCategory {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE') || '';
    return {
      ...subCategory,
      image: subCategory.image ? `${domain}${subCategory.image}` : null,
    };
  }

  private transformImageUrls(subCategories: SubCategory[]): SubCategory[] {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE') || '';
    return subCategories.map((subCategory) => ({
      ...subCategory,
      image: subCategory.image ? `${domain}${subCategory.image}` : null,
    }));
  }
}