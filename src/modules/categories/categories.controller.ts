import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
  UseInterceptors,
  ConflictException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../authentication/jwt-authentication.guard';
import CategoryDto from './category.dto';
import { CategoriesService } from './categories.service';

/**
 * Controller handling HTTP requests for category management
 */
@ApiTags('Categories')
@Controller('categories')
@UseInterceptors(ClassSerializerInterceptor)
export default class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * GET /categories
   * Retrieves all categories with details
   * @returns {Promise<Array>} List of all categories with subcategories
   */
  @Get()
  getCategories() {
    return this.categoriesService.getCategories();
  }

  /**
   * GET /categories/id/:id
   * Retrieves a specific category by ID
   * @param {number} id - Category ID
   * @returns {Promise<Object>} The requested category with details
   */
  @Get('id/:id')
  getCategoryById(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.getCategoryById(id);
  }

  /**
   * GET /categories/slug/:slug
   * Retrieves a category by slug
   * @param {string} slug - Category slug
   * @returns {Promise<Object>} The requested category with details
   */
  @Get('slug/:slug')
  getCategoryBySlug(@Param('slug') slug: string) {
    return this.categoriesService.getCategoryBySlug(slug);
  }

  /**
   * PUT /categories/:id
   * Updates an existing category (requires authentication)
   * @param {number} id - Category ID to update
   * @param {CategoryDto} categoryData - New category data
   * @returns {Promise<Object>} The updated category with details
   * @throws {ConflictException} If slug already exists
   */
  @Put(':id')
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() categoryData: CategoryDto,
  ) {
    // Check if slug is available for this category
    const isSlugAvailable = await this.categoriesService.isSlugAvailable(
      categoryData.slug,
      id,
    );

    if (!isSlugAvailable) {
      throw new ConflictException(
        `Category with slug "${categoryData.slug}" already exists`,
      );
    }

    // Check if title is available
    const isTitleAvailable = await this.categoriesService.isTitleAvailable(
      categoryData.title,
      id,
    );

    if (!isTitleAvailable) {
      throw new ConflictException(
        `Category with title "${categoryData.title}" already exists`,
      );
    }

    return this.categoriesService.updateCategory(id, categoryData);
  }

  /**
   * POST /categories
   * Creates a new category (requires authentication)
   * @param {CategoryDto} categoryData - Category data to create
   * @returns {Promise<Object>} The created category with details
   * @throws {ConflictException} If slug or title already exists
   */
  @Post()
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  async createCategory(@Body() categoryData: CategoryDto) {
    // Check if slug is available
    const isSlugAvailable = await this.categoriesService.isSlugAvailable(
      categoryData.slug,
    );

    if (!isSlugAvailable) {
      throw new ConflictException(
        `Category with slug "${categoryData.slug}" already exists`,
      );
    }

    // Check if title is available
    const isTitleAvailable = await this.categoriesService.isTitleAvailable(
      categoryData.title,
    );

    if (!isTitleAvailable) {
      throw new ConflictException(
        `Category with title "${categoryData.title}" already exists`,
      );
    }

    return this.categoriesService.createCategory(categoryData);
  }

  /**
   * DELETE /categories/:id
   * Deletes a category (requires authentication)
   * Sets categoryId to NULL for all associated products and subcategories
   * @param {number} id - Category ID to delete
   * @returns {Promise<void>}
   */
  @Delete(':id')
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  deleteCategory(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.deleteCategory(id);
  }

  /**
   * GET /categories/:id/stats
   * Get category statistics
   * @param {number} id - Category ID
   * @returns {Promise<Object>} Category with statistics
   */
  @Get(':id/stats')
  getCategoryStats(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.getCategoryWithStats(id);
  }

  /**
   * GET /categories/popular
   * Get popular categories by product count
   * @returns {Promise<Array>} Popular categories
   */
  @Get('popular')
  getPopularCategories() {
    return this.categoriesService.getPopularCategories();
  }

  /**
   * GET /categories/:id/can-delete
   * Check if category can be safely deleted
   * @param {number} id - Category ID
   * @returns {Promise<Object>} Dependencies information
   */
  @Get(':id/can-delete')
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  checkCanDelete(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.checkCanDelete(id);
  }
}
