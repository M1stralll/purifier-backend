import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Category } from './entities/category.entity';
import { SubCategory } from '../subCategories/entities/subcategory.entity';
import { Product } from '../products/entities/product.entity';
import CategoryDto from './category.dto';
import { FilesService } from '../files/files.service';
import { ConfigService } from '@nestjs/config';

/**
 * Simple repository for basic CRUD operations
 */
@Injectable()
export class CategoriesRepository {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  /**
   * Find all categories
   */
  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      order: {
        title: 'ASC',
      },
    });
  }

  /**
   * Find category by ID
   */
  async findById(id: number): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { id } });
  }

  /**
   * Find category by slug
   */
  async findBySlug(slug: string): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { slug } });
  }

  /**
   * Find category by title
   */
  async findByTitle(title: string): Promise<Category | null> {
    return this.categoryRepository.findOne({ where: { title } });
  }

  /**
   * Create a new category
   */
  async create(categoryData: CategoryDto): Promise<Category> {
    const category = this.categoryRepository.create({
      title: categoryData.title,
      image: categoryData.image,
      slug: categoryData.slug,
    });
    return this.categoryRepository.save(category);
  }

  /**
   * Update category
   */
  async update(
    id: number,
    categoryData: CategoryDto,
  ): Promise<Category | null> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get old category for image management
      const oldCategory = await queryRunner.manager.findOne(Category, {
        where: { id },
      });

      if (!oldCategory) {
        await queryRunner.rollbackTransaction();
        return null;
      }

      // Update category
      await queryRunner.manager.update(Category, id, {
        title: categoryData.title,
        image: categoryData.image,
        slug: categoryData.slug,
      });

      // Delete old image if changed
      if (oldCategory.image !== categoryData.image) {
        const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
        const oldImageKey = oldCategory.image.replace(`${domain}/`, '');
        await this.filesService.deleteFile(oldImageKey);
      }

      await queryRunner.commitTransaction();

      // Return updated category
      return this.findById(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete category
   */
  async delete(id: number): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get category for image deletion
      const category = await queryRunner.manager.findOne(Category, {
        where: { id },
      });

      if (!category) {
        await queryRunner.rollbackTransaction();
        return false;
      }

      // Nullify categoryId in products and subcategories
      await queryRunner.manager.update(
        Product,
        { categoryId: id },
        { categoryId: null },
      );
      await queryRunner.manager.update(
        SubCategory,
        { categoryId: id },
        { categoryId: null },
      );

      // Delete category
      const result = await queryRunner.manager.delete(Category, id);

      // Delete image file
      const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
      const imageKey = category.image.replace(`${domain}/`, '');
      await this.filesService.deleteFile(imageKey);

      await queryRunner.commitTransaction();
      return result.affected > 0;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
