import { Injectable, NotFoundException } from '@nestjs/common';
import { Knex, knex } from 'knex';
import { ConfigService } from '@nestjs/config';
import DatabaseService from '../../database/database.service';
import BrandDto from './brand.dto';
import BrandModel from './brand.model';

/**
 * Service responsible for managing brands in the database
 */
@Injectable()
export class BrandsService {
  private readonly knex: Knex;

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
  ) {
    this.knex = knex({
      client: 'postgresql',
      connection: {
        host: this.configService.get('POSTGRES_HOST'),
        port: this.configService.get('POSTGRES_PORT'),
        user: this.configService.get('POSTGRES_USER'),
        password: this.configService.get('POSTGRES_PASSWORD'),
        database: this.configService.get('POSTGRES_DB'),
      },
    });
  }

  /**
   * Retrieves all brands from the database
   * @returns {Promise<BrandModel[]>} Array of brand models sorted by title
   */
  async getBrands(): Promise<BrandModel[]> {
    const brands = await this.knex('brands')
      .select('*')
      .orderBy('title', 'asc');

    return brands.map((brand) => new BrandModel(brand));
  }

  /**
   * Retrieves a single brand by its ID
   * @param {number} id - The brand ID
   * @returns {Promise<BrandModel>} The brand model
   * @throws {NotFoundException} If brand with given ID doesn't exist
   */
  async getBrandById(id: number): Promise<BrandModel> {
    const brand = await this.knex('brands').where('id', id).first();

    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    return new BrandModel(brand);
  }

  /**
   * Retrieves a brand by its title
   * @param {string} title - The brand title to search for
   * @returns {Promise<BrandModel | null>} The brand model or null if not found
   */
  async getBrandByTitle(title: string): Promise<BrandModel | null> {
    const brand = await this.knex('brands').where('title', title).first();

    return brand ? new BrandModel(brand) : null;
  }

  /**
   * Creates a new brand in the database
   * @param {BrandDto} brandData - The brand data to create
   * @returns {Promise<BrandModel>} The created brand model
   * @throws {Error} If database operation fails
   */
  async createBrand(brandData: BrandDto): Promise<BrandModel> {
    const trx = await this.knex.transaction();

    try {
      const [brand] = await trx('brands')
        .insert({ title: brandData.title })
        .returning('*');

      await trx.commit();
      return new BrandModel(brand);
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Updates an existing brand
   * @param {number} id - The brand ID to update
   * @param {BrandDto} brandData - The new brand data
   * @returns {Promise<BrandModel>} The updated brand model
   * @throws {NotFoundException} If brand with given ID doesn't exist
   * @throws {Error} If database operation fails
   */
  async updateBrand(id: number, brandData: BrandDto): Promise<BrandModel> {
    const trx = await this.knex.transaction();

    try {
      const [brand] = await trx('brands')
        .where('id', id)
        .update({ title: brandData.title })
        .returning('*');

      if (!brand) {
        await trx.rollback();
        throw new NotFoundException(`Brand with ID ${id} not found`);
      }

      await trx.commit();
      return new BrandModel(brand);
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  /**
   * Deletes a brand and updates related products
   * Sets brandId to NULL for all products associated with this brand
   * @param {number} id - The brand ID to delete
   * @returns {Promise<void>}
   * @throws {NotFoundException} If brand with given ID doesn't exist
   * @throws {Error} If database operation fails
   */
  async deleteBrand(id: number): Promise<void> {
    const trx = await this.knex.transaction();

    try {
      // First, check if brand exists
      const brand = await trx('brands').where('id', id).first();

      if (!brand) {
        await trx.rollback();
        throw new NotFoundException(`Brand with ID ${id} not found`);
      }

      // Set brandId to NULL for all products with this brand
      await trx('products').where('brandId', id).update({ brandId: null });

      // Delete the brand
      await trx('brands').where('id', id).delete();

      await trx.commit();
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }
}