import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductDto } from './dto/product.dto';
import ProductsRepository from './products.repository';
import { ProductsQueryRepository } from './products-query.repository';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
  ) {}

  async getProducts(
    categoryId?: number,
    subCategorySlugs?: string[],
    priceMin?: number,
    priceMax?: number,
    orderBy = 'id',
    sort: 'ASC' | 'DESC' = 'DESC',
    page = 1,
    searchQuery?: string,
  ) {
    // If search query is provided, use search method
    if (searchQuery && searchQuery.trim()) {
      const searchResults = await this.productsQueryRepository.searchProducts(
        searchQuery,
      );
      return {
        items: searchResults,
        totalCount: searchResults.length,
        next: null,
      };
    }

    // Otherwise, use filters
    const result = await this.productsQueryRepository.findWithFilters({
      categoryId,
      subCategoryIds: subCategorySlugs,
      priceMin,
      priceMax,
      orderBy,
      sort,
      page,
      limit: 12,
    });

    return {
      items: result.items,
      totalCount: result.totalCount,
      next: result.hasNext ? page + 1 : null,
    };
  }

  async getProductById(id: number) {
    const product = await this.productsQueryRepository.findByIdWithDetails(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async getProductBySlug(slug: string) {
    const product = await this.productsQueryRepository.findBySlugWithDetails(
      slug,
    );
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }
    return product;
  }

  async createProduct(productData: ProductDto) {
    return this.productsRepository.create(productData);
  }

  async updateProduct(id: number, productData: ProductDto) {
    const product = await this.productsRepository.update(id, productData);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async deleteProduct(id: number) {
    const deleted = await this.productsRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
  }

  async updateProductStatus(id: number, isActive: boolean) {
    const updated = await this.productsRepository.updateStatus(id, isActive);
    if (!updated) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return { success: true };
  }

  async getProductsByCategory(categoryId: number, limit = 10) {
    return this.productsQueryRepository.findByCategory(categoryId, limit);
  }

  async getProductsByBrand(brandId: number, limit = 10) {
    return this.productsQueryRepository.findByBrand(brandId, limit);
  }

  async getFeaturedProducts(limit = 8) {
    return this.productsQueryRepository.getFeaturedProducts(limit);
  }

  async searchProducts(searchTerm: string) {
    return this.productsQueryRepository.searchProducts(searchTerm);
  }

  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    const exists = await this.productsQueryRepository.checkSlugExists(
      slug,
      excludeId,
    );
    return !exists;
  }

  async checkProductExists(id: number): Promise<boolean> {
    return this.productsRepository.exists(id);
  }
}
