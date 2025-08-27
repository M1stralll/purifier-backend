import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Brand } from './entities/brand.entity';
import BrandDto from './brand.dto';
import { Product } from '../products/entities/product.entity';

/**
 * Simple repository for basic CRUD operations
 */
@Injectable()
export class BrandsRepository {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Find all brands
   */
  async findAll(): Promise<Brand[]> {
    return this.brandRepository.find({
      order: {
        title: 'ASC',
      },
    });
  }

  /**
   * Find brand by ID
   */
  async findById(id: number): Promise<Brand | null> {
    return this.brandRepository.findOne({ where: { id } });
  }

  /**
   * Find brand by title
   */
  async findByTitle(title: string): Promise<Brand | null> {
    return this.brandRepository.findOne({ where: { title } });
  }

  /**
   * Create a new brand
   */
  async create(brandData: BrandDto): Promise<Brand> {
    const brand = this.brandRepository.create({
      title: brandData.title,
    });
    return this.brandRepository.save(brand);
  }

  /**
   * Update brand
   */
  async update(id: number, brandData: BrandDto): Promise<Brand | null> {
    const result = await this.brandRepository.update(id, {
      title: brandData.title,
    });
    if (result.affected === 0) {
      return null;
    }
    return this.findById(id);
  }

  /**
   * Delete brand
   */
  async delete(id: number): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Nullify brandId in products
      await queryRunner.manager.update(
        Product,
        { brandId: id },
        { brandId: null },
      );

      // Delete brand
      const result = await queryRunner.manager.delete(Brand, id);

      await queryRunner.commitTransaction();
      return result.affected > 0;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
