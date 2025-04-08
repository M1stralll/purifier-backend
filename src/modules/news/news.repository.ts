import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import DatabaseService from '../../database/database.service';
import { FilesService } from '../files/files.service';
import { PoolClient } from 'pg';
import { NewsDto } from './dto/news.dto';

@Injectable()
class NewsRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  async get({
    orderBy = 'createDate',
    sort = 'DESC',
    page = 1,
    limit = 12,
  }: {
    orderBy?: string;
    sort?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }) {
    const offset = (page - 1) * limit;
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const allowedOrderFields = ['createDate', 'id'];
    const safeOrderBy = allowedOrderFields.includes(orderBy)
      ? orderBy
      : 'createDate';

    const sqlQuery = `
WITH selected_news AS (
  SELECT 
    news.*,
    (
      SELECT ARRAY(
        SELECT CONCAT('${domain}/', url)
        FROM news_images
        WHERE "newsId" = news.id
        ORDER BY position
      )
    ) AS images
  FROM news
  ORDER BY "${safeOrderBy}" ${sort}
  OFFSET ${offset}
  LIMIT ${limit}
),
total_count AS (SELECT COUNT(*) FROM news)
SELECT *, (SELECT COUNT(*) FROM total_count) AS total
FROM selected_news;
`;

    const result = await this.databaseService.runQuery(sqlQuery);

    return {
      items: result.rows,
      totalCount: Number(result.rows[0]?.total) || 0,
      hasNext: result.rows.length >= limit,
    };
  }

  async getBySlug(slug: string) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const sqlQuery = `
    SELECT 
      p.*,
      (
        SELECT ARRAY(
          SELECT CONCAT('${domain}/', url) 
          FROM news_images 
          WHERE "newsId" = p.id
          ORDER BY position
        )
      ) AS images
    FROM news p
    WHERE p.slug = $1
    LIMIT 1;
  `;

    const result = await this.databaseService.runQuery(sqlQuery, [slug]);

    if (!result.rows.length) {
      throw new NotFoundException('Акция не найдена');
    }

    return result.rows[0];
  }

  async create(newsData: NewsDto) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const client = await this.databaseService.getPoolClient();

    try {
      await client.query('BEGIN');

      const insertPromoQuery = `
  INSERT INTO news (
    title, description, "createDate", "withCatalogButton", slug, "shortDescription"
  ) VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING id;
`;

      const newsResult = await client.query(insertPromoQuery, [
        newsData.title,
        newsData.description,
        newsData.createDate,
        newsData.withCatalogButton,
        newsData.slug,
        newsData.shortDescription,
      ]);

      const newsId = newsResult.rows[0].id;

      if (newsData.images && newsData.images.length > 0) {
        const imageUrls = newsData.images.map((image) =>
          image.replace(`${domain}/`, ''),
        );
        const insertImagesQuery = `
        INSERT INTO news_images ("newsId", url)
        VALUES ($1, $2)
      `;

        for (const url of imageUrls) {
          await client.query(insertImagesQuery, [newsId, url]);
        }
      }

      await client.query('COMMIT');
      return { success: true, id: newsId };
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error('Ошибка при создании акции');
    } finally {
      client.release();
    }
  }

  async update(id: number, updateData: NewsDto) {
    const client = await this.databaseService.getPoolClient();
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    try {
      await client.query('BEGIN');

      const {
        rows: [news],
      } = await client.query<{ id: number }>(
        `SELECT id FROM news WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!news) throw new NotFoundException('Новость не найдена');

      // 3. Обновляем основные поля
      await client.query(
        `UPDATE news SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        "createDate" = COALESCE($3, "createDate"),
        "withCatalogButton" = COALESCE($4, "withCatalogButton"),
        slug = COALESCE($5, slug),
        shortDescription = COALESCE($6, shortDescription),
      WHERE id = $7`,
        [
          updateData.title,
          updateData.description,
          updateData.createDate,
          updateData.withCatalogButton,
          updateData.slug,
          updateData.shortDescription,
          id,
        ],
      );

      if (updateData.images !== undefined) {
        const { rows: currentImages } = await client.query<{ url: string }>(
          `SELECT url FROM news_images WHERE "newsId" = $1`,
          [id],
        );

        const currentUrls = currentImages.map((img) => img.url);

        const targetImages =
          updateData.images === null ? currentUrls : updateData.images || [];

        const cleanCurrent = currentUrls.map((url) =>
          url.replace(`${domain}/`, ''),
        );
        const cleanTarget = targetImages.map((url) =>
          url.replace(`${domain}/`, ''),
        );

        const toAdd = cleanTarget.filter((url) => !cleanCurrent.includes(url));
        const toRemove = cleanCurrent.filter(
          (url) => !cleanTarget.includes(url),
        );

        // Удаляем старые
        if (toRemove.length > 0) {
          await client.query(
            `DELETE FROM news_images 
           WHERE "newsId" = $1 AND url = ANY($2)`,
            [id, toRemove],
          );
        }

        if (toAdd.length > 0) {
          const values = toAdd
            .map((url, index) => `(${id}, '${url}', ${index + 1})`)
            .join(',');

          await client.query(
            `INSERT INTO news_images ("newsId", url, position)
           VALUES ${values}`,
          );
        }

        // Обновляем позиции
        await Promise.all(
          cleanTarget.map((url, index) =>
            client.query(
              `UPDATE news_images SET position = $1
             WHERE "newsId" = $2 AND url = $3`,
              [index + 1, id, url],
            ),
          ),
        );
      }

      await client.query('COMMIT');
      return { success: true };
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error('Ошибка при обновлении новости');
    } finally {
      client.release();
    }
  }

  async delete(id: number) {
    const client = await this.databaseService.getPoolClient();

    try {
      const currentImagesResponse = await client.query(
        `SELECT url FROM news_images WHERE "newsId" = $1`,
        [id],
      );
      const currentImages = currentImagesResponse.rows.map((row) => row.url);

      for (const imageUrl of currentImages) {
        const fileKey = imageUrl.split('/').pop();
        await this.filesService.deleteFile(fileKey);
      }

      await this.removeImagesFromPromo(client, id);

      const databaseResponse = await client.query(
        `DELETE FROM news WHERE id = $1`,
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

  private async removeImagesFromPromo(client: PoolClient, newsId: number) {
    return client.query(
      `
          DELETE FROM news_images WHERE "newsId" = $1
            `,
      [newsId],
    );
  }

  private async addImagesToPromo(
    client: PoolClient,
    newsId: number,
    images: string[] | null,
  ) {
    if (!images || images.length === 0) {
      return;
    }

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const { rows: existingImages } = await client.query(
      `SELECT url FROM news_images WHERE "newsId" = $1`,
      [newsId],
    );

    const existingUrls = new Set(
      existingImages.map((img: { url: any }) => img.url),
    );

    let position = 1;
    for (let image of images) {
      if (image.startsWith(domain)) {
        image = image.replace(`${domain}/`, '');
      }

      // Добавляем картинку, только если её нет в БД
      if (!existingUrls.has(image)) {
        await client.query(
          `INSERT INTO news_images(url, position, "newsId") VALUES($1, $2, $3) RETURNING * `,
          [image, position, newsId],
        );
      }
      position++;
    }
  }
}

export default NewsRepository;
