import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../authentication/jwt-authentication.guard';
import { SubCategoryDto } from './subCategory.dto';
import { SubCategoriesService } from './subCategories.service';

@ApiTags('Subcategories')
@Controller('subcategories')
@UseInterceptors(ClassSerializerInterceptor)
export class SubCategoriesController {
  constructor(private readonly subCategoriesService: SubCategoriesService) {}

  @Get()
  getSubCategories() {
    return this.subCategoriesService.getSubCategories();
  }

  @Get('id/:id')
  getSubCategoryById(@Param('id') id: number) {
    return this.subCategoriesService.getSubCategoryById(id);
  }

  @Get('slug/:slug')
  getSubCategoryBySlug(@Param('slug') slug: string) {
    return this.subCategoriesService.getSubCategoryBySlug(slug);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  updateSubCategory(
    @Param('id') id: number,
    @Body() subCategoryData: SubCategoryDto,
  ) {
    return this.subCategoriesService.updateSubCategory(id, subCategoryData);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  createSubCategory(@Body() subCategoryData: SubCategoryDto) {
    return this.subCategoriesService.createSubCategory(subCategoryData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  deleteSubCategory(@Param('id') id: number) {
    return this.subCategoriesService.deleteSubCategory(id);
  }
}
