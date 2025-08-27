import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import CategoryDto from './category.dto';
import { Category } from './entities/category.entity';
import { CategoriesRepository } from './categories.repository';
import { CategoriesQueryRepository } from './categories-query.repository';
import { CategoryWithDetailsData } from './categories.types';

/**
 * Service responsible for category business logic
 */
@Injectable()
export class CategoriesService {
  constructor(
    private readonly categoriesRepository: CategoriesRepository,
    private readonly categoriesQueryRepository: CategoriesQueryRepository,
  ) {}

  /**
   * Retrieves all categories with details
   * @returns {Promise<CategoryWithDetailsData[]>} Array of categories with subcategories
   */
  async getCategories(): Promise<CategoryWithDetailsData[]> {
    return this.categoriesQueryRepository.findAllWithDetails();
  }

  /**
   * Retrieves a single category by ID
   * @param {number} id - Category ID
   * @returns {Promise<CategoryWithDetailsData>} The category with details
   * @throws {NotFoundException} If category doesn't exist
   */
  async getCategoryById(id: number): Promise<CategoryWithDetailsData> {
    const category = await this.categoriesQueryRepository.findByIdWithDetails(id);

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  /**
   * Retrieves a category by slug
   * @param {string} slug - Category slug
   * @returns {Promise<CategoryWithDetailsData>} The category with details
   * @throws {NotFoundException} If category doesn't exist
   */
  async getCategoryBySlug(slug: string): Promise<CategoryWithDetailsData> {
    const category = await this.categoriesQueryRepository.findBySlugWithDetails(slug);

    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }

    return category;
  }

  /**
   * Creates a new category
   * @param {CategoryDto} categoryData - Category data
   * @returns {Promise<CategoryWithDetailsData>} Created category with details
   * @throws {ConflictException} If slug already exists
   */
  async createCategory(categoryData: CategoryDto): Promise<CategoryWithDetailsData> {
    // Check if slug already exists
    const slugExists = await this.categoriesQueryRepository.checkSlugExists(
      categoryData.slug,
    );
    if (slugExists) {
      throw new ConflictException(
        `Category with slug "${categoryData.slug}" already exists`,
      );
    }

    const category = await this.categoriesRepository.create(categoryData);
    return this.getCategoryById(category.id);
  }

  /**
   * Updates an existing category
   * @param {number} id - Category ID
   * @param {CategoryDto} categoryData - New category data
   * @returns {Promise<CategoryWithDetailsData>} Updated category with details
   * @throws {NotFoundException} If category doesn't exist
   * @throws {ConflictException} If slug already exists
   */
  async updateCategory(
    id: number,
    categoryData: CategoryDto,
  ): Promise<CategoryWithDetailsData> {
    // Check if slug already exists (excluding current category)
    const slugExists = await this.categoriesQueryRepository.checkSlugExists(
      categoryData.slug,
      id,
    );
    if (slugExists) {
      throw new ConflictException(
        `Category with slug "${categoryData.slug}" already exists`,
      );
    }

    const updatedCategory = await this.categoriesRepository.update(
      id,
      categoryData,
    );

    if (!updatedCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return this.getCategoryById(id);
  }

  /**
   * Deletes a category
   * @param {number} id - Category ID
   * @returns {Promise<void>}
   * @throws {NotFoundException} If category doesn't exist
   */
  async deleteCategory(id: number): Promise<void> {
    const deleted = await this.categoriesRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
  }

  /**
   * Gets category statistics
   * @param {number} id - Category ID
   * @returns {Promise<object>} Category with stats
   * @throws {NotFoundException} If category doesn't exist
   */
  async getCategoryWithStats(id: number) {
    const category = await this.getCategoryById(id);
    const stats = await this.categoriesQueryRepository.getCategoryStats(id);

    return {
      category,
      ...stats,
    };
  }

  /**
   * Search categories
   * @param {string} searchTerm - Search term
   * @returns {Promise<Category[]>} Found categories
   */
  async searchCategories(searchTerm: string): Promise<Category[]> {
    if (!searchTerm || searchTerm.trim() === '') {
      return this.categoriesRepository.findAll();
    }

    return this.categoriesQueryRepository.search(searchTerm);
  }

  /**
   * Get categories with pagination
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} search - Search term
   * @returns {Promise<object>} Paginated response
   */
  async getCategoriesPaginated(page = 1, limit = 10, search?: string) {
    return this.categoriesQueryRepository.findPaginated(page, limit, search);
  }

  /**
   * Get categories with counts
   * @returns {Promise<Array>} Categories with product and subcategory counts
   */
  async getCategoriesWithCounts() {
    return this.categoriesQueryRepository.findAllWithCounts();
  }

  /**
   * Get popular categories
   * @param {number} limit - Number of categories to return
   * @returns {Promise<Array>} Popular categories
   */
  async getPopularCategories(limit = 10) {
    return this.categoriesQueryRepository.findPopularCategories(limit);
  }

  /**
   * Check if category can be safely deleted
   * @param {number} id - Category ID
   * @returns {Promise<object>} Dependencies info
   */
  async checkCanDelete(id: number) {
    const category = await this.getCategoryById(id);
    const dependencies = await this.categoriesQueryRepository.checkDependencies(id);

    return {
      canDelete:
        dependencies.activeProducts === 0 &&
        dependencies.totalSubCategories === 0,
      category,
      dependencies,
    };
  }

  /**
   * Checks if category title is available
   * @param {string} title - Category title to check
   * @param {number} excludeId - ID to exclude from check (for updates)
   * @returns {Promise<boolean>} True if title is available
   */
  async isTitleAvailable(title: string, excludeId?: number): Promise<boolean> {
    const existing = await this.categoriesRepository.findByTitle(title);

    if (!existing) {
      return true;
    }

    return excludeId !== undefined && existing.id === excludeId;
  }

  /**
   * Checks if category slug is available
   * @param {string} slug - Category slug to check
   * @param {number} excludeId - ID to exclude from check (for updates)
   * @returns {Promise<boolean>} True if slug is available
   */
  async isSlugAvailable(slug: string, excludeId?: number): Promise<boolean> {
    return !(await this.categoriesQueryRepository.checkSlugExists(
      slug,
      excludeId,
    ));
  }
}