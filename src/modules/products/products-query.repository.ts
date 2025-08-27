import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsQueryRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Get products with filters, pagination, and sorting
   */
  async findWithFilters({
    categoryId,
    subCategoryIds,
    priceMin,
    priceMax,
    orderBy = 'id',
    sort = 'DESC',
    page = 1,
    limit = 12,
  }: {
    categoryId?: number;
    subCategoryIds?: string[];
    priceMin?: number | null;
    priceMax?: number | null;
    orderBy?: string;
    sort?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }) {
    const skip = (page - 1) * limit;
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    let query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.subCategory', 'subCategory')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.isActive = :isActive', { isActive: true });

    // Apply filters
    if (categoryId) {
      query = query.andWhere('product.categoryId = :categoryId', {
        categoryId,
      });
    }

    if (subCategoryIds && subCategoryIds.length > 0) {
      query = query.andWhere(
        'subCategory.slug IN (:...subCategorySlugs)',
        { subCategorySlugs: subCategoryIds }
      );
    }

    if (priceMin && priceMax) {
      query = query.andWhere(
        'product.price BETWEEN :priceMin AND :priceMax',
        { priceMin, priceMax }
      );
    } else if (priceMin) {
      query = query.andWhere('product.price >= :priceMin', { priceMin });
    } else if (priceMax) {
      query = query.andWhere('product.price <= :priceMax', { priceMax });
    }

    // Apply sorting
    const allowedOrderFields = ['id', 'price', 'title', 'createdAt'];
    const safeOrderBy = allowedOrderFields.includes(orderBy) ? orderBy : 'id';
    query = query
      .orderBy(`product.${safeOrderBy}`, sort)
      .addOrderBy('images.position', 'ASC');

    // Apply pagination
    query = query.skip(skip).take(limit);

    // Execute query
    const [items, total] = await query.getManyAndCount();

    // Transform images URLs
    const itemsWithFullUrls = items.map((product) => ({
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
      subCategory: product.subCategory
        ? {
            ...product.subCategory,
            image: product.subCategory.image
              ? `${domain}/${product.subCategory.image}`
              : null,
          }
        : null,
    }));

    return {
      items: itemsWithFullUrls,
      totalCount: total,
      hasNext: skip + items.length < total,
    };
  }

  /**
   * Search products by text
   */
  async searchProducts(searchTerm: string, limit = 20) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.subCategory', 'subCategory')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere(
        '(LOWER(product.title) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))',
        { search: `%${searchTerm}%` }
      )
      .orderBy('product.title', 'ASC')
      .addOrderBy('images.position', 'ASC')
      .limit(limit);

    const results = await query.getMany();

    // Transform URLs
    return results.map((product) => ({
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
      subCategory: product.subCategory
        ? {
            ...product.subCategory,
            image: product.subCategory.image
              ? `${domain}/${product.subCategory.image}`
              : null,
          }
        : null,
    }));
  }

  /**
   * Get product with all details by slug
   */
  async findBySlugWithDetails(slug: string) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const product = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.subCategory', 'subCategory')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.slug = :slug', { slug })
      .orderBy('images.position', 'ASC')
      .getOne();

    if (!product) {
      return null;
    }

    // Transform URLs
    return {
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
      subCategory: product.subCategory
        ? {
            ...product.subCategory,
            image: product.subCategory.image
              ? `${domain}/${product.subCategory.image}`
              : null,
          }
        : null,
    };
  }

  /**
   * Get product with all details by id
   */
  async findByIdWithDetails(id: number) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const product = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.subCategory', 'subCategory')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.id = :id', { id })
      .orderBy('images.position', 'ASC')
      .getOne();

    if (!product) {
      return null;
    }

    // Transform URLs
    return {
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
      subCategory: product.subCategory
        ? {
            ...product.subCategory,
            image: product.subCategory.image
              ? `${domain}/${product.subCategory.image}`
              : null,
          }
        : null,
    };
  }

  /**
   * Get products by category
   */
  async findByCategory(categoryId: number, limit = 10) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const products = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.categoryId = :categoryId', { categoryId })
      .andWhere('product.isActive = :isActive', { isActive: true })
      .orderBy('product.createdAt', 'DESC')
      .addOrderBy('images.position', 'ASC')
      .limit(limit)
      .getMany();

    // Transform URLs
    return products.map((product) => ({
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
    }));
  }

  /**
   * Get products by brand
   */
  async findByBrand(brandId: number, limit = 10) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const products = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.brandId = :brandId', { brandId })
      .andWhere('product.isActive = :isActive', { isActive: true })
      .orderBy('product.createdAt', 'DESC')
      .addOrderBy('images.position', 'ASC')
      .limit(limit)
      .getMany();

    // Transform URLs
    return products.map((product) => ({
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
    }));
  }

  /**
   * Count products by filters
   */
  async countByFilters(filters: {
    categoryId?: number;
    brandId?: number;
    isActive?: boolean;
  }): Promise<number> {
    let query = this.productRepository.createQueryBuilder('product');

    if (filters.categoryId) {
      query = query.andWhere('product.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters.brandId) {
      query = query.andWhere('product.brandId = :brandId', {
        brandId: filters.brandId,
      });
    }

    if (filters.isActive !== undefined) {
      query = query.andWhere('product.isActive = :isActive', {
        isActive: filters.isActive,
      });
    }

    return query.getCount();
  }

  /**
   * Check if slug exists
   */
  async checkSlugExists(slug: string, excludeId?: number): Promise<boolean> {
    let query = this.productRepository
      .createQueryBuilder('product')
      .where('product.slug = :slug', { slug });

    if (excludeId) {
      query = query.andWhere('product.id != :id', { id: excludeId });
    }

    const count = await query.getCount();
    return count > 0;
  }

  /**
   * Get featured products
   */
  async getFeaturedProducts(limit = 8) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const products = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('product.price IS NOT NULL')
      .orderBy('product.createdAt', 'DESC')
      .addOrderBy('images.position', 'ASC')
      .limit(limit)
      .getMany();

    // Transform URLs
    return products.map((product) => ({
      ...product,
      images: product.images?.map((img) => `${domain}/${img.url}`) || [],
      category: product.category
        ? {
            ...product.category,
            image: product.category.image
              ? `${domain}/${product.category.image}`
              : null,
          }
        : null,
    }));
  }
}