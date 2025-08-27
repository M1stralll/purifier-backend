import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { SubCategoryDto } from './subCategory.dto';
import { SubCategoryRepository } from './subcategory.repository';
import { SubCategoryQueryRepository } from './subcategory-query.repository';

@Injectable()
export class SubCategoriesService {
  constructor(
    private readonly subCategoryRepository: SubCategoryRepository,
    private readonly subCategoryQueryRepository: SubCategoryQueryRepository,
  ) {}

  async getSubCategories() {
    return this.subCategoryQueryRepository.findAllWithDetails();
  }

  async getSubCategoryById(id: number) {
    const subCategory = await this.subCategoryQueryRepository.findByIdWithDetails(id);
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
    return subCategory;
  }

  async getSubCategoryBySlug(slug: string) {
    const subCategory = await this.subCategoryQueryRepository.findBySlugWithDetails(slug);
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with slug "${slug}" not found`);
    }
    return subCategory;
  }

  async createSubCategory(subCategoryData: SubCategoryDto) {
    const slugExists = await this.subCategoryQueryRepository.checkSlugExists(subCategoryData.slug);
    if (slugExists) {
      throw new ConflictException(`SubCategory with slug "${subCategoryData.slug}" already exists`);
    }

    return this.subCategoryRepository.create(subCategoryData);
  }

  async updateSubCategory(id: number, subCategoryData: SubCategoryDto) {
    const slugExists = await this.subCategoryQueryRepository.checkSlugExists(subCategoryData.slug, id);
    if (slugExists) {
      throw new ConflictException(`SubCategory with slug "${subCategoryData.slug}" already exists`);
    }

    const subCategory = await this.subCategoryRepository.update(id, subCategoryData);
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
    return subCategory;
  }

  async deleteSubCategory(id: number) {
    const deleted = await this.subCategoryRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
  }

  async getSubCategoriesByCategory(categoryId: number) {
    return this.subCategoryQueryRepository.findByCategoryId(categoryId);
  }

  async searchSubCategories(searchTerm: string) {
    return this.subCategoryQueryRepository.search(searchTerm);
  }
}
