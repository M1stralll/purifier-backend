import { Injectable, NotFoundException } from '@nestjs/common';
import BrandDto from './brand.dto';
import { Brand } from './entities/brand.entity';
import { BrandsRepository } from './brands.repository';
import { BrandsQueryRepository } from './brands-query.repository';

/**
 * Service responsible for brand business logic
 */
@Injectable()
export class BrandsService {
  constructor(
    private readonly brandsRepository: BrandsRepository,
    private readonly brandsQueryRepository: BrandsQueryRepository,
  ) {}

  /**
   * Retrieves all brands
   * @returns {Promise<Brand[]>} Array of brands
   */
  async getBrands(): Promise<Brand[]> {
    return this.brandsRepository.findAll();
  }

  /**
   * Retrieves a single brand by ID
   * @param {number} id - Brand ID
   * @returns {Promise<Brand>} The brand entity
   * @throws {NotFoundException} If brand doesn't exist
   */
  async getBrandById(id: number): Promise<Brand> {
    const brand = await this.brandsRepository.findById(id);

    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    return brand;
  }

  /**
   * Retrieves a brand by title
   * @param {string} title - Brand title
   * @returns {Promise<Brand | null>} Brand or null
   */
  async getBrandByTitle(title: string): Promise<Brand | null> {
    return this.brandsRepository.findByTitle(title);
  }

  /**
   * Creates a new brand
   * @param {BrandDto} brandData - Brand data
   * @returns {Promise<Brand>} Created brand
   */
  async createBrand(brandData: BrandDto): Promise<Brand> {
    return this.brandsRepository.create(brandData);
  }

  /**
   * Updates an existing brand
   * @param {number} id - Brand ID
   * @param {BrandDto} brandData - New brand data
   * @returns {Promise<Brand>} Updated brand
   * @throws {NotFoundException} If brand doesn't exist
   */
  async updateBrand(id: number, brandData: BrandDto): Promise<Brand> {
    const updatedBrand = await this.brandsRepository.update(id, brandData);

    if (!updatedBrand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    return updatedBrand;
  }

  /**
   * Deletes a brand
   * @param {number} id - Brand ID
   * @returns {Promise<void>}
   * @throws {NotFoundException} If brand doesn't exist
   */
  async deleteBrand(id: number): Promise<void> {
    const deleted = await this.brandsRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }
  }

  /**
   * Gets brands with product count
   * @returns {Promise<Array>} Brands with product count
   */
  async getBrandsWithProductCount() {
    return this.brandsQueryRepository.findAllWithProductCount();
  }

  /**
   * Gets brand statistics
   * @param {number} id - Brand ID
   * @returns {Promise<object>} Brand with stats
   * @throws {NotFoundException} If brand doesn't exist
   */
  async getBrandWithStats(id: number) {
    const brand = await this.getBrandById(id);
    const stats = await this.brandsQueryRepository.getBrandStats(id);

    return {
      brand,
      ...stats,
    };
  }

  /**
   * Search brands
   * @param {string} searchTerm - Search term
   * @returns {Promise<Brand[]>} Found brands
   */
  async searchBrands(searchTerm: string): Promise<Brand[]> {
    if (!searchTerm || searchTerm.trim() === '') {
      return this.brandsRepository.findAll();
    }

    return this.brandsQueryRepository.search(searchTerm);
  }

  /**
   * Get brands with pagination
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} search - Search term
   * @returns {Promise<object>} Paginated response
   */
  async getBrandsPaginated(page = 1, limit = 10, search?: string) {
    return this.brandsQueryRepository.findPaginated(page, limit, search);
  }

  /**
   * Get product count for brand
   * @param {number} id - Brand ID
   * @returns {Promise<number>} Product count
   */
  async getProductCount(id: number): Promise<number> {
    return this.brandsQueryRepository.countProducts(id);
  }

  /**
   * Get popular brands
   * @param {number} limit - Number of brands to return
   * @returns {Promise<Array>} Popular brands
   */
  async getPopularBrands(limit = 10) {
    return this.brandsQueryRepository.findPopularBrands(limit);
  }

  /**
   * Checks if brand title is available
   * @param {string} title - Brand title to check
   * @param {number} excludeId - ID to exclude from check (for updates)
   * @returns {Promise<boolean>} True if title is available
   */
  async isTitleAvailable(title: string, excludeId?: number): Promise<boolean> {
    const existing = await this.brandsRepository.findByTitle(title);

    if (!existing) {
      return true;
    }

    return excludeId !== undefined && existing.id === excludeId;
  }

  /**
   * Check existence
   * @param {string} title - Brand title
   * @returns {Promise<object>} Existence info
   */
  async checkExistence(title: string) {
    return this.brandsQueryRepository.checkExistence(title);
  }

  /**
   * Check if title exists
   * @param {string} title - Brand title
   * @param {number} excludeId - ID to exclude
   * @returns {Promise<boolean>} True if exists
   */
  async checkTitleExists(title: string, excludeId?: number): Promise<boolean> {
    return this.brandsQueryRepository.checkTitleExists(title, excludeId);
  }

  /**
   * Check if brand can be safely deleted
   * @param {number} id - Brand ID
   * @returns {Promise<object>} Dependencies info
   */
  async checkCanDelete(id: number) {
    const brand = await this.getBrandById(id);
    const dependencies = await this.brandsQueryRepository.checkDependencies(id);

    return {
      canDelete: dependencies.activeProducts === 0,
      brand,
      dependencies,
    };
  }
}