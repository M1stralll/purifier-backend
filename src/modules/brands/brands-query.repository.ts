import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Brand } from './entities/brand.entity';
import { Product } from '../products/entities/product.entity';
import {
  BrandWithProductCount,
  BrandStats,
  PaginatedResponse,
  BrandDependencies,
  BrandExistence,
} from './brands.types';

/**
 * Query repository for complex database queries
 */
@Injectable()
export class BrandsQueryRepository {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  /**
   * Count products for a brand
   */
  async countProducts(brandId: number): Promise<number> {
    return this.productRepository.count({
      where: { brandId },
    });
  }

  /**
   * Get brands with product count
   */
  async findAllWithProductCount(): Promise<BrandWithProductCount[]> {
    const brands = await this.brandRepository
      .createQueryBuilder('brand')
      .loadRelationCountAndMap('brand.product_count', 'brand.products')
      .orderBy('brand.title', 'ASC')
      .getMany();

    return brands.map((brand) => ({
      ...brand,
      product_count: (brand as any).product_count || 0,
    }));
  }

  /**
   * Search brands by title
   */
  async search(searchTerm: string): Promise<Brand[]> {
    return this.brandRepository.find({
      where: {
        title: ILike(`%${searchTerm}%`),
      },
      order: {
        title: 'ASC',
      },
    });
  }

  /**
   * Get brands with pagination
   */
  async findPaginated(
    page: number,
    limit: number,
    search?: string,
  ): Promise<PaginatedResponse<Brand>> {
    const skip = (page - 1) * limit;

    const queryBuilder = this.brandRepository.createQueryBuilder('brand');

    if (search) {
      queryBuilder.where('brand.title ILIKE :search', {
        search: `%${search}%`,
      });
    }

    const [data, total] = await queryBuilder
      .orderBy('brand.title', 'ASC')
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
   * Get brand statistics
   */
  async getBrandStats(brandId: number): Promise<BrandStats> {
    const totalProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.brandId = :brandId', { brandId })
      .getCount();

    const activeProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.brandId = :brandId', { brandId })
      .andWhere('product.isActive = true')
      .getCount();

    return {
      total_products: totalProducts,
      active_products: activeProducts,
    };
  }

  /**
   * Check if brand has dependencies
   */
  async checkDependencies(brandId: number): Promise<BrandDependencies> {
    const totalProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.brandId = :brandId', { brandId })
      .getCount();

    const activeProducts = await this.productRepository
      .createQueryBuilder('product')
      .where('product.brandId = :brandId', { brandId })
      .andWhere('product.isActive = true')
      .getCount();

    return {
      totalProducts,
      activeProducts,
    };
  }

  /**
   * Get popular brands by product count
   */
  async findPopularBrands(limit = 10): Promise<BrandWithProductCount[]> {
    const brands = await this.brandRepository
      .createQueryBuilder('brand')
      .loadRelationCountAndMap('brand.product_count', 'brand.products')
      .orderBy('brand.product_count', 'DESC')
      .limit(limit)
      .getMany();

    return brands.map((brand) => ({
      ...brand,
      product_count: (brand as any).product_count || 0,
    }));
  }

  /**
   * Check if title exists
   */
  async checkTitleExists(title: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.brandRepository
      .createQueryBuilder('brand')
      .where('brand.title = :title', { title });

    if (excludeId) {
      queryBuilder.andWhere('brand.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  /**
   * Check brand existence by title and id
   */
  async checkExistence(title: string): Promise<BrandExistence> {
    const brand = await this.brandRepository.findOne({
      where: { title },
      select: ['id', 'title'],
    });

    return {
      exists: !!brand,
      id: brand?.id,
      title: brand?.title,
    };
  }
}
