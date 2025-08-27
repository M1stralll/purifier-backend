import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Category } from './entities/category.entity';
import { SubCategory } from '../subCategories/entities/subcategory.entity';
import { Product } from '../products/entities/product.entity';
import {
  CategoryWithDetailsData,
  CategoryStats,
  PaginatedResponse,
  CategoryDependencies,
  CategoryWithProductCount,
} from './categories.types';

/**
 * Query repository for complex database queries
 */
@Injectable()
export class CategoriesQueryRepository {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoryRepository: Repository<SubCategory>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Get all categories with subcategories and product count
   */
  async findAllWithDetails(): Promise<CategoryWithDetailsData[]> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const categories = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.subCategories', 'subCategory')
      .loadRelationCountAndMap(
        'category.totalProductsCount',
        'category.products',
      )
      .orderBy('category.title', 'ASC')
      .getMany();

    return categories.map((category) => ({
      id: category.id,
      title: category.title,
      image: category.image ? `${domain}/${category.image}` : category.image,
      slug: category.slug,
      subCategories:
        category.subCategories?.map((sub) => ({
          id: sub.id,
          title: sub.title,
          description: sub.description,
          slug: sub.slug,
          categoryId: sub.categoryId,
          image: sub.image ? `${domain}/${sub.image}` : sub.image,
        })) || null,
      totalProductsCount: (category as any).totalProductsCount || 0,
    }));
  }

  /**
   * Get category with details by ID
   */
  async findByIdWithDetails(
    id: number,
  ): Promise<CategoryWithDetailsData | undefined> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const category = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.subCategories', 'subCategory')
      .loadRelationCountAndMap(
        'category.totalProductsCount',
        'category.products',
      )
      .where('category.id = :id', { id })
      .getOne();

    if (!category) {
      return undefined;
    }

    return {
      id: category.id,
      title: category.title,
      image: category.image ? `${domain}/${category.image}` : category.image,
      slug: category.slug,
      subCategories:
        category.subCategories?.map((sub) => ({
          id: sub.id,
          title: sub.title,
          description: sub.description,
          slug: sub.slug,
          categoryId: sub.categoryId,
          image: sub.image ? `${domain}/${sub.image}` : sub.image,
        })) || null,
      totalProductsCount: (category as any).totalProductsCount || 0,
    };
  }

  /**
   * Get category with details by slug
   */
  async findBySlugWithDetails(
    slug: string,
  ): Promise<CategoryWithDetailsData | undefined> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const category = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.subCategories', 'subCategory')
      .loadRelationCountAndMap(
        'category.totalProductsCount',
        'category.products',
      )
      .where('category.slug = :slug', { slug })
      .getOne();

    if (!category) {
      return undefined;
    }

    return {
      id: category.id,
      title: category.title,
      image: category.image ? `${domain}/${category.image}` : category.image,
      slug: category.slug,
      subCategories:
        category.subCategories?.map((sub) => ({
          id: sub.id,
          title: sub.title,
          description: sub.description,
          slug: sub.slug,
          categoryId: sub.categoryId,
          image: sub.image ? `${domain}/${sub.image}` : sub.image,
        })) || null,
      totalProductsCount: (category as any).totalProductsCount || 0,
    };
  }

  /**
   * Search categories by title
   */
  async search(searchTerm: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: [
        { title: ILike(`%${searchTerm}%`) },
        { slug: ILike(`%${searchTerm}%`) },
      ],
      order: {
        title: 'ASC',
      },
    });
  }

  /**
   * Get categories with pagination
   */
  async findPaginated(
    page: number,
    limit: number,
    search?: string,
  ): Promise<PaginatedResponse<Category>> {
    const skip = (page - 1) * limit;

    const queryBuilder = this.categoryRepository.createQueryBuilder('category');

    if (search) {
      queryBuilder.where(
        'category.title ILIKE :search OR category.slug ILIKE :search',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('category.title', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get category statistics
   */
  async getCategoryStats(categoryId: number): Promise<CategoryStats> {
    const totalProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.categoryId = :categoryId', { categoryId })
      .getCount();

    const activeProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.categoryId = :categoryId', { categoryId })
      .andWhere('product.isActive = true')
      .getCount();

    const totalSubCategories = await this.subCategoryRepository
      .createQueryBuilder('subCategory')
      .where('subCategory.categoryId = :categoryId', { categoryId })
      .getCount();

    return {
      total_products: totalProducts,
      active_products: activeProducts,
      total_subcategories: totalSubCategories,
    };
  }

  /**
   * Get categories with product and subcategory count
   */
  async findAllWithCounts(): Promise<CategoryWithProductCount[]> {
    const categories = await this.categoryRepository
      .createQueryBuilder('category')
      .loadRelationCountAndMap('category.product_count', 'category.products')
      .loadRelationCountAndMap(
        'category.subcategory_count',
        'category.subCategories',
      )
      .orderBy('category.title', 'ASC')
      .getMany();

    return categories.map((category) => ({
      ...category,
      product_count: (category as any).product_count || 0,
      subcategory_count: (category as any).subcategory_count || 0,
    }));
  }

  /**
   * Check if category has dependencies
   */
  async checkDependencies(categoryId: number): Promise<CategoryDependencies> {
    const totalProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.categoryId = :categoryId', { categoryId })
      .getCount();

    const activeProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.categoryId = :categoryId', { categoryId })
      .andWhere('product.isActive = true')
      .getCount();

    const totalSubCategories = await this.subCategoryRepository
      .createQueryBuilder('subCategory')
      .where('subCategory.categoryId = :categoryId', { categoryId })
      .getCount();

    return {
      totalProducts,
      activeProducts,
      totalSubCategories,
    };
  }

  /**
   * Get popular categories by product count
   */
  async findPopularCategories(limit = 10): Promise<CategoryWithProductCount[]> {
    const categories = await this.categoryRepository
      .createQueryBuilder('category')
      .loadRelationCountAndMap('category.product_count', 'category.products')
      .orderBy('category.product_count', 'DESC')
      .limit(limit)
      .getMany();

    return categories.map((category) => ({
      ...category,
      product_count: (category as any).product_count || 0,
      subcategory_count: 0,
    }));
  }

  /**
   * Check if slug exists
   */
  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.categoryRepository
      .createQueryBuilder('category')
      .where('category.slug = :slug', { slug });

    if (excludeId) {
      queryBuilder.andWhere('category.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }
}
