import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PoolClient } from 'pg';
import DatabaseService from '../../database/database.service';
import { ProductDto } from './dto/product.dto';
import ProductWithDetails from './productWithDetails.model';
import { FilesService } from '../files/files.service';

@Injectable()
class ProductsRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  async get(
    categoryId: number,
    subCategoryIds: string[],
    priceMin: number | null,
    priceMax: number | null,
    orderBy: string,
    sort: string,
    next: number | null = 1,
  ) {
    const limit = 12;
    const page = (next - 1) * limit;

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const whereSql = [];

    if (priceMin & priceMax) {
      whereSql.push(`price BETWEEN ${priceMin} AND ${priceMax}`);
    } else if (priceMin) {
      whereSql.push(`price >= ${priceMin}`);
    } else if (priceMax) {
      whereSql.push(`price <= ${priceMax}`);
    }

    if (categoryId) {
      whereSql.push(`"categoryId" = ${categoryId}`);
    }

    if (subCategoryIds?.length) {
      const slugList = subCategoryIds.map((slug) => `'${slug}'`).join(',');
      whereSql.push(`
    "subCategoryId" IN (
      SELECT id
      FROM sub_categories
      WHERE slug IN (${slugList})
    )
  `);
    }

    let whereSqlQuery = ``;

    if (whereSql.length > 0) {
      whereSqlQuery = 'WHERE ' + whereSql.join(' AND ');
    }

    const allowedOrderFields = ['id', 'price', 'title', 'createdAt'];
    const safeOrderBy = allowedOrderFields.includes(orderBy) ? orderBy : 'id';
    
    const sqlQuery = `--sql 
        WITH selected_products
        AS (
            SELECT *
                ,(
                    SELECT json_build_object('id', brand.id, 'title', brand.title)
                    FROM (
                        SELECT *
                        FROM brands
                        WHERE brands.id = products."brandId"
                        ) brand
                    ) AS "brand"
                ,(
                    SELECT json_build_object('id', category.id, 'title', category.title, 'image', CONCAT('${domain}/', category.image))
                    FROM (
                        SELECT *
                        FROM categories
                        WHERE categories.id = products."categoryId"
                        ) category
                    ) AS "category"
                , (
                    SELECT json_build_object('id', "subCategory".id, 'title', "subCategory".title, 'image', CONCAT('${domain}/', "subCategory".image))
                    FROM (
                        SELECT *
                        FROM sub_categories
                        WHERE sub_categories.id = products."subCategoryId"
                        ) "subCategory"
                    ) AS "subCategory"
                , (
                    SELECT ARRAY
                    (
                        SELECT CONCAT('${domain}/', url) AS "url"
                        FROM product_images
                        WHERE product_images."productId" = products.id
                        ORDER BY position
                        )
                    ) AS images   
            FROM products
            ${whereSqlQuery}
            ORDER BY "${safeOrderBy}" ${sort}
            OFFSET ${page} ROWS
            FETCH NEXT ${limit} ROWS ONLY 
            ),
            total_products_count_response 
            AS (
                SELECT COUNT(*)::INT AS total_products_count
                FROM products
                ${whereSqlQuery}
            )
        SELECT *
        FROM selected_products, total_products_count_response;
        `;

    const databaseResponse = await this.databaseService.runQuery(sqlQuery);

    const items = databaseResponse.rows.map(
      (databaseRow) => new ProductWithDetails({ ...databaseRow }),
    );
    const count = databaseResponse.rows[0]?.total_products_count || 0;

    const hasNextPage = count - (page + limit) > 0;

    return {
      items,
      totalCount: count,
      next: hasNextPage ? next + 1 : null,
    };
  }

  async getWithDetailsSlug(productSlug: string) {
    const client = await this.databaseService.getPoolClient();
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    try {
      const productResponse = await client.query(
        `SELECT *
            , (
                SELECT json_build_object('id', brand.id, 'title', brand.title)
                FROM(
                    SELECT *
                    FROM brands
                    WHERE brands.id = products."brandId"
                ) brand
        ) AS "brand"
            , (
                SELECT json_build_object('id', category.id, 'title', category.title, 'image', CONCAT('${domain}/', category.image))
        FROM(
            SELECT *
            FROM categories
                    WHERE categories.id = products."categoryId"
        ) category
                ) AS "category"
            , (
                SELECT json_build_object('id', "subCategory".id, 'title', "subCategory".title, 'image', CONCAT('${domain}/', "subCategory".image))
        FROM(
            SELECT *
            FROM sub_categories
                    WHERE sub_categories.id = products."subCategoryId"
        ) "subCategory"
                ) AS "subCategory"
            , (
                SELECT ARRAY
                    (
                        SELECT CONCAT('${domain}/', url) AS "url"
                    FROM product_images
                    WHERE product_images."productId" = products.id
                    ORDER BY position
                    )
                ) AS images 
                FROM products
            WHERE products.slug = $1`,
        [productSlug],
      );
      const productEntity = productResponse.rows[0];

      if (!productEntity) {
        throw new NotFoundException();
      }

      return new ProductWithDetails({ ...productEntity });
    } catch (error) {
      throw error;
    } finally {
      client.release();
    }
  }

  async getWithDetails(productId: number) {
    const client = await this.databaseService.getPoolClient();
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    try {
      const productResponse = await client.query(
        `SELECT *
            , (
                SELECT json_build_object('id', brand.id, 'title', brand.title)
                FROM(
                    SELECT *
                    FROM brands
                    WHERE brands.id = products."brandId"
                ) brand
        ) AS "brand"
            , (
                SELECT json_build_object('id', category.id, 'title', category.title, 'image', CONCAT('${domain}/', category.image))
        FROM(
            SELECT *
            FROM categories
                    WHERE categories.id = products."categoryId"
        ) category
                ) AS "category"
            , (
                SELECT json_build_object('id', "subCategory".id, 'title', "subCategory".title, 'image', CONCAT('${domain}/', "subCategory".image))
        FROM(
            SELECT *
            FROM sub_categories
                    WHERE sub_categories.id = products."subCategoryId"
        ) "subCategory"
                ) AS "subCategory"
            , (
                SELECT ARRAY
                    (
                        SELECT CONCAT('${domain}/', url) AS "url"
                    FROM product_images
                    WHERE product_images."productId" = products.id
                    ORDER BY position
                    )
                ) AS images 
                FROM products
            WHERE products.id = $1`,
        [productId],
      );
      const productEntity = productResponse.rows[0];

      if (!productEntity) {
        throw new NotFoundException();
      }

      return new ProductWithDetails({ ...productEntity });
    } catch (error) {
      throw error;
    } finally {
      client.release();
    }
  }

  async create(productData: ProductDto) {
    const client = await this.databaseService.getPoolClient();
    try {
      await client.query('BEGIN;');

      console.log(
        productData.title,
        productData.description,
        productData.slug,
        productData.characteristics,
        productData.points,
        productData.price,
        productData.brandId,
        productData.categoryId,
        productData.subCategoryId,
        productData.shortDescription,
        productData.delivery,
        productData.payment,
      );

      // TODO: Do validation if brandId, categoryId, subCategoryId  does no exist

      const productResponse = await client.query(
        `INSERT INTO products(title, description, slug, characteristics, points, price, "brandId", "categoryId", "subCategoryId", "short_description") 
   VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [
          productData.title,
          productData.description,
          productData.slug,
          productData.characteristics,
          productData.points,
          productData.price,
          productData.brandId,
          productData.categoryId,
          productData.subCategoryId,
          productData.shortDescription,
        ],
      );

      const productEntity = productResponse.rows[0];

      await this.addImagesToProduct(
        client,
        productEntity.id,
        productData.images,
      );

      await client.query(`COMMIT; `);
      return this.getWithDetails(productEntity.id);
    } catch (error) {
      await client.query('ROLLBACK;');
      throw error;
    } finally {
      client.release();
    }
  }

  private async removeImagesFromProduct(client: PoolClient, productId: number) {
    return client.query(
      `
          DELETE FROM product_images WHERE "productId" = $1
            `,
      [productId],
    );
  }

  private async addImagesToProduct(
    client: PoolClient,
    productId: number,
    images: string[] | null,
  ) {
    if (!images || images.length === 0) {
      return;
    }

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const { rows: existingImages } = await client.query(
      `SELECT url FROM product_images WHERE "productId" = $1`,
      [productId],
    );

    const existingUrls = new Set(existingImages.map((img) => img.url));

    let position = 1;
    for (let image of images) {
      if (image.startsWith(domain)) {
        image = image.replace(`${domain}/`, '');
      }

      // Добавляем картинку, только если её нет в БД
      if (!existingUrls.has(image)) {
        await client.query(
          `INSERT INTO product_images(url, position, "productId") VALUES($1, $2, $3) RETURNING * `,
          [image, position, productId],
        );
      }
      position++;
    }
  }

  private async getImageUrlsRelatedToProduct(
    client: PoolClient,
    productId: number,
  ): Promise<string[]> {
    const domain = this.configService.get<string>('SELECTEL_DOMAIN_IMAGE');

    const imagesUrlResponse = await client.query(
      `SELECT CASE 
        WHEN url LIKE 'http%' THEN url 
        ELSE CONCAT(CAST($2 AS TEXT), '/', url) 
      END AS url
     FROM product_images
     WHERE "productId" = $1
     ORDER BY position`,
      [productId, domain],
    );
    return imagesUrlResponse.rows.map((row) => row.url);
  }

  // private async updateImages(
  //   client: PoolClient,
  //   productId: number,
  //   newImages: string[],
  // ) {
  //   if (newImages.length === 0) {
  //     return;
  //   }
  //
  //   await this.removeImagesFromProduct(client, productId);
  //   await this.addImagesToProduct(client, productId, newImages);
  //   return await this.getImageUrlsRelatedToProduct(client, productId);
  // }

  async update(id: number, productData: ProductDto) {
    const client = await this.databaseService.getPoolClient();

    try {
      await client.query('BEGIN;');

      const currentImagesResponse = await client.query(
        `SELECT url FROM product_images WHERE "productId" = $1`,
        [id],
      );
      const currentImages = currentImagesResponse.rows.map((row) => row.url);
      const domain = this.configService.get<string>('SELECTEL_DOMAIN_IMAGE');

      if (productData.images === null) {
        console.log('Изображения не изменились, оставляем старые.');
        productData.images = currentImages; // Если изображения не переданы, оставляем старые
      } else {
        const oldImagesSet = new Set(
          currentImages.map((img) => img.replace(`${domain}/`, '')),
        );
        const newImagesSet = new Set(
          productData.images.map((img) => img.replace(`${domain}/`, '')),
        );

        console.log('Текущие изображения:', [...oldImagesSet]);
        console.log('Новые изображения:', [...newImagesSet]);

        // 1️⃣ Определяем, какие картинки нужно добавить (которых нет в старом списке)
        const imagesToAdd = [...newImagesSet].filter(
          (img) => !oldImagesSet.has(img),
        );

        // 2️⃣ Определяем, какие картинки нужно удалить (которые были, но пропали)
        const imagesToDelete = [...oldImagesSet].filter(
          (img) => !newImagesSet.has(img),
        );

        if (imagesToAdd.length > 0) {
          console.log('Добавляем новые изображения:', imagesToAdd);
          await this.addImagesToProduct(client, id, imagesToAdd);
        }

        if (imagesToDelete.length > 0) {
          console.log('Удаляем изображения:', imagesToDelete);
          for (const imageUrl of imagesToDelete) {
            const fileKey = imageUrl.split('/').pop();
            await this.filesService.deleteFile(fileKey);
            await client.query(
              `DELETE FROM product_images WHERE "productId" = $1 AND url = $2`,
              [id, imageUrl],
            );
          }
        }

        // 3️⃣ Обновляем порядок изображений в БД
        await Promise.all(
          productData.images.map((img, index) => {
            return client.query(
              `UPDATE product_images 
             SET position = $1 
             WHERE "productId" = $2 AND url = $3`,
              [index, id, img.replace(`${domain}/`, '')],
            );
          }),
        );
      }

      const productResponse = await client.query(
        `UPDATE products SET 
        title = $2,
        description = $3,
        characteristics = $4,
        points = $5,
        price = $6,
        "brandId" = $7,
        "categoryId" = $8,
        "subCategoryId" = $9,
        "short_description" = $10,
        slug = $11,
        delivery = $12,
        payment = $13
      WHERE id = $1 
      RETURNING *`,
        [
          id,
          productData.title,
          productData.description,
          productData.characteristics,
          productData.points,
          productData.price,
          productData.brandId,
          productData.categoryId,
          productData.subCategoryId,
          productData.shortDescription,
          productData.slug,
          productData.delivery,
          productData.payment,
        ],
      );

      const productEntity = productResponse.rows[0];
      if (!productEntity) {
        throw new NotFoundException();
      }

      await client.query(`COMMIT;`);
      return this.getWithDetails(productEntity.id);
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
      const currentImagesResponse = await client.query(
        `SELECT url FROM product_images WHERE "productId" = $1`,
        [id],
      );
      const currentImages = currentImagesResponse.rows.map((row) => row.url);

      for (const imageUrl of currentImages) {
        const fileKey = imageUrl.split('/').pop();
        await this.filesService.deleteFile(fileKey);
      }

      await this.removeImagesFromProduct(client, id);

      const databaseResponse = await client.query(
        `DELETE FROM products WHERE id = $1`,
        [id],
      );

      if (databaseResponse.rowCount === 0) {
        throw new NotFoundException();
      }
    } catch (error) {
      throw error;
    } finally {
      client.release();
    }
  }
}

export default ProductsRepository;
