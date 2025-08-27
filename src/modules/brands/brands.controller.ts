import {
  Body,
  ClassSerializerInterceptor,
  ConflictException,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../authentication/jwt-authentication.guard';
import BrandDto from './brand.dto';
import { BrandsService } from './brands.service';

/**
 * Controller handling HTTP requests for brand management
 */
@ApiTags('Brands')
@Controller('brands')
@UseInterceptors(ClassSerializerInterceptor)
export default class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  /**
   * GET /brands
   * Retrieves all brands
   * @returns {Promise<BrandModel[]>} List of all brands
   */
  @Get()
  getBrands() {
    return this.brandsService.getBrands();
  }

  /**
   * GET /brands/:id
   * Retrieves a specific brand by ID
   * @param {number} id - Brand ID
   * @returns {Promise<BrandModel>} The requested brand
   */
  @Get(':id')
  getBrandById(@Param('id', ParseIntPipe) id: number) {
    return this.brandsService.getBrandById(id);
  }

  /**
   * PUT /brands/:id
   * Updates an existing brand (requires authentication)
   * @param {number} id - Brand ID to update
   * @param {BrandDto} brandData - New brand data
   * @returns {Promise<BrandModel>} The updated brand
   * @throws {ConflictException} If brand with same title already exists
   */
  @Put(':id')
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  async updateBrand(
    @Param('id', ParseIntPipe) id: number,
    @Body() brandData: BrandDto,
  ) {
    // Check if another brand with this title already exists
    const existingBrand = await this.brandsService.getBrandByTitle(
      brandData.title,
    );
    if (existingBrand && existingBrand.id !== id) {
      throw new ConflictException(
        `Brand with title "${brandData.title}" already exists`,
      );
    }

    return this.brandsService.updateBrand(id, brandData);
  }

  /**
   * POST /brands
   * Creates a new brand (requires authentication)
   * @param {BrandDto} brandData - Brand data to create
   * @returns {Promise<BrandModel>} The created brand
   * @throws {ConflictException} If brand with same title already exists
   */
  @Post()
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  async createBrand(@Body() brandData: BrandDto) {
    // Check if brand with this title already exists
    const existingBrand = await this.brandsService.getBrandByTitle(
      brandData.title,
    );
    if (existingBrand) {
      throw new ConflictException(
        `Brand with title "${brandData.title}" already exists`,
      );
    }

    return this.brandsService.createBrand(brandData);
  }

  /**
   * DELETE /brands/:id
   * Deletes a brand (requires authentication)
   * Sets brandId to NULL for all associated products
   * @param {number} id - Brand ID to delete
   * @returns {Promise<void>}
   */
  @Delete(':id')
  @ApiBearerAuth('defaultBearerAuth')
  @UseGuards(JwtAuthGuard)
  deleteBrand(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.brandsService.deleteBrand(id);
  }
}
