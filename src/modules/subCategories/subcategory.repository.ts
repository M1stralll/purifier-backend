import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SubCategory } from './entities/subcategory.entity';
import { SubCategoryDto } from './subCategory.dto';

@Injectable()
export class SubCategoryRepository {
  constructor(
    @InjectRepository(SubCategory)
    private readonly subCategoryRepository: Repository<SubCategory>,
  ) {}

  async findAll(): Promise<SubCategory[]> {
    return this.subCategoryRepository.find({
      relations: ['category'],
      order: { title: 'ASC' },
    });
  }

  async findById(id: number): Promise<SubCategory | null> {
    return this.subCategoryRepository.findOne({
      where: { id },
      relations: ['category'],
    });
  }

  async findBySlug(slug: string): Promise<SubCategory | null> {
    return this.subCategoryRepository.findOne({
      where: { slug },
      relations: ['category'],
    });
  }

  async create(subCategoryData: SubCategoryDto): Promise<SubCategory> {
    const subCategory = this.subCategoryRepository.create({
      title: subCategoryData.title,
      description: subCategoryData.description,
      image: subCategoryData.image,
      slug: subCategoryData.slug,
      categoryId: subCategoryData.categoryId,
    });

    const saved = await this.subCategoryRepository.save(subCategory);
    return this.findById(saved.id);
  }

  async update(id: number, subCategoryData: SubCategoryDto): Promise<SubCategory | null> {
    await this.subCategoryRepository.update(id, {
      title: subCategoryData.title,
      description: subCategoryData.description,
      image: subCategoryData.image,
      slug: subCategoryData.slug,
      categoryId: subCategoryData.categoryId,
    });

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.subCategoryRepository.delete(id);
    return result.affected > 0;
  }

  async exists(id: number): Promise<boolean> {
    const count = await this.subCategoryRepository.count({ where: { id } });
    return count > 0;
  }
}