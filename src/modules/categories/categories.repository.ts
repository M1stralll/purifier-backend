import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import DatabaseService from '../../database/database.service';
import CategoryDto from './category.dto';
import { CategoryWithDetails } from './categoryWithDetails.model';
import { FilesService } from '../files/files.service';

@Injectable()
class CategoriesRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  async getAll() {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const databaseResponse = await this.databaseService.runQuery(
      `SELECT id,
              title,
              image AS "image",
              (
                  SELECT json_agg(json_build_object(
                          'id', sub_categories.id,
                          'title', sub_categories.title,
                          'description', sub_categories.description,
                          'slug', sub_categories.slug,
                          'categoryId', sub_categories."categoryId",
                          'image', CONCAT('${domain}/', sub_categories.image)
                                  ))
                  FROM sub_categories
                  WHERE sub_categories."categoryId" = categories.id
              ) as "subCategories",
              (
                  SELECT COUNT(*)
                  FROM products
                  WHERE products."categoryId" = categories.id
              ) AS "totalProductsCount",
              slug
       FROM categories`,
    );

    return databaseResponse.rows.map(
      (databaseRow) => new CategoryWithDetails(databaseRow),
    );
  }

  async getBySlug(slug: string) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const categoryResponse = await this.databaseService.runQuery(
      `SELECT id,
              title,
              slug,
              image AS "image",
              (
                  SELECT json_agg(json_build_object(
                          'id', sub_categories.id,
                          'title', sub_categories.title,
                          'slug', sub_categories.slug,
                          'description', sub_categories.description,
                          'categoryId', sub_categories."categoryId",
                          'image', CONCAT('${domain}/', sub_categories.image)
                                  ))
                  FROM sub_categories
                  WHERE sub_categories."categoryId" = categories.id
              ) as "subCategories"
       FROM categories
       WHERE categories.slug = $1`,
      [slug],
    );
    const categoryEntity = categoryResponse.rows[0];

    if (!categoryEntity) {
      throw new NotFoundException();
    }

    return new CategoryWithDetails({ ...categoryEntity });
  }

  async getById(id: number) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const categoryResponse = await this.databaseService.runQuery(
      `SELECT id,
              title,
              slug,
              image AS "image",
              (
                  SELECT json_agg(json_build_object(
                          'id', sub_categories.id,
                          'title', sub_categories.title,
                          'description', sub_categories.description,
                          'slug', sub_categories.slug,
                          'categoryId', sub_categories."categoryId",
                          'image', CONCAT('${domain}/', sub_categories.image)
                                  ))
                  FROM sub_categories
                  WHERE sub_categories."categoryId" = categories.id
              ) as "subCategories"
       FROM categories
       WHERE categories.id = $1`,
      [id],
    );
    const categoryEntity = categoryResponse.rows[0];

    if (!categoryEntity) {
      throw new NotFoundException();
    }

    return new CategoryWithDetails({ ...categoryEntity });
  }

  async create(categoryData: CategoryDto) {
    const client = await this.databaseService.getPoolClient();
    try {
      await client.query('BEGIN;');
      const categoryResponse = await client.query(
        `INSERT INTO categories (title,
                                 image,
                                 slug)
         VALUES ($1,
                 $2,
                 $3) RETURNING *`,
        [categoryData.title, categoryData.image, categoryData.slug],
      );

      const categoryEntity = categoryResponse.rows[0];

      await client.query('COMMIT;');
      return this.getById(categoryEntity.id);
    } catch (error) {
      await client.query('ROLLBACK;');
      throw error;
    } finally {
      client.release();
    }
  }

  async update(id: number, categoryData: CategoryDto) {
    const client = await this.databaseService.getPoolClient();

    try {
      await client.query('BEGIN;');

      const oldCategory = await this.getById(id);
      const oldImageKey = oldCategory.image.split('/').pop();

      const categoryResponse = await client.query(
        `UPDATE categories
         SET title = $2,
             image = $3,
             slug = $4
         WHERE id = $1 RETURNING *`,
        [id, categoryData.title, categoryData.image, categoryData.slug],
      );
      const categoryEntity = categoryResponse.rows[0];
      if (!categoryEntity) {
        throw new NotFoundException();
      }

      if (oldCategory.image !== categoryData.image) {
        await this.filesService.deleteFile(oldImageKey);
      }

      await client.query('COMMIT;');
      return this.getById(id);
    } catch (error) {
      await client.query('ROLLBACK;');
      throw error;
    } finally {
      client.release();
    }
  }

  async delete(id: number) {
    const client = await this.databaseService.getPoolClient();

    try {
      const category = await this.getById(id);
      const imageKey = category.image.split('/').pop();

      await client.query(
        `UPDATE products
         SET "categoryId" = NULL
         WHERE "categoryId" = $1 RETURNING *`,
        [id],
      );
      await client.query(
        `UPDATE sub_categories
         SET "categoryId" = NULL
         WHERE "categoryId" = $1 RETURNING *`,
        [id],
      );

      const databaseResponse = await client.query(
        `DELETE
         FROM categories
         WHERE id = $1`,
        [id],
      );

      if (databaseResponse.rowCount === 0) {
        throw new NotFoundException();
      }

      await this.filesService.deleteFile(imageKey);
    } catch (error) {
      throw error;
    } finally {
      client.release();
    }
  }
}

export default CategoriesRepository;
