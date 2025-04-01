import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import DatabaseService from '../../database/database.service';
import { FilesService } from '../files/files.service';
import { PoolClient } from 'pg';

@Injectable()
class PromoRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  async getPromosEndingTomorrow(currentDate: Date, tomorrow: Date) {
    const sqlQuery = `
    SELECT * 
    FROM promos 
    WHERE "endDate" BETWEEN $1 AND $2;
  `;

    const result = await this.databaseService.runQuery(sqlQuery, [
      currentDate.toISOString(),
      tomorrow.toISOString(),
    ]);

    return result.rows;
  }

  async get({
    orderBy = 'startDate',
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

    const allowedOrderFields = ['startDate', 'endDate', 'id']; // Список разрешённых полей
    const safeOrderBy = allowedOrderFields.includes(orderBy)
      ? orderBy
      : 'startDate';

    const sqlQuery = `
    WITH selected_promos AS (
      SELECT 
        promos.*,
        (
          SELECT ARRAY(
            SELECT CONCAT('${domain}/', url)
            FROM promo_images
            WHERE "promoId" = promos.id
            ORDER BY position
          )
        ) AS images,
        CONCAT('${domain}/', promos.banner) AS banner 
      FROM promos
      ORDER BY "${safeOrderBy}" ${sort}
      OFFSET ${offset}
      LIMIT ${limit}
    ),
    total_count AS (SELECT COUNT(*) FROM promos)
    SELECT *, (SELECT count FROM total_count) as total
    FROM selected_promos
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
          FROM promo_images 
          WHERE "promoId" = p.id
          ORDER BY position
        )
      ) AS images,
      CONCAT('${domain}/', p.banner) AS banner
    FROM promos p
    WHERE p.slug = $1
    LIMIT 1;
  `;

    const result = await this.databaseService.runQuery(sqlQuery, [slug]);

    if (!result.rows.length) {
      throw new NotFoundException('Акция не найдена');
    }

    return result.rows[0];
  }

  async create(promoData: {
    title: string;
    slug: string;
    description: string;
    shortDescription?: string;
    additionalInfo?: string;
    banner?: string;
    images?: string[];
    startDate?: string;
    endDate?: string;
  }) {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const client = await this.databaseService.getPoolClient();

    try {
      await client.query('BEGIN');

      // Вставляем основную информацию о промо-акции
      const insertPromoQuery = `
      INSERT INTO promos (
        title, slug, description, "shortDescription", "additionalInfo", "startDate", "endDate"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id;
    `;

      const promoResult = await client.query(insertPromoQuery, [
        promoData.title,
        promoData.slug,
        promoData.description,
        promoData.shortDescription || null,
        promoData.additionalInfo || null,
        promoData.startDate,
        promoData.endDate,
      ]);

      const promoId = promoResult.rows[0].id; // Получаем ID созданной акции

      // Вставляем баннер в таблицу promos, если он есть
      if (promoData.banner) {
        const bannerUrl = promoData.banner.replace(`${domain}/`, '');
        await client.query(
          `
        UPDATE promos 
        SET banner = $1 
        WHERE id = $2;
      `,
          [bannerUrl, promoId],
        );
      }

      // Сохраняем изображения в таблицу promo_images
      if (promoData.images && promoData.images.length > 0) {
        const imageUrls = promoData.images.map((image) =>
          image.replace(`${domain}/`, ''),
        );
        const insertImagesQuery = `
        INSERT INTO promo_images ("promoId", url)
        VALUES ($1, $2)
      `;

        for (const url of imageUrls) {
          await client.query(insertImagesQuery, [promoId, url]);
        }
      }

      await client.query('COMMIT');
      return { success: true, id: promoId };
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error('Ошибка при создании акции');
    } finally {
      client.release();
    }
  }

  async update(
    id: number,
    updateData: {
      title?: string;
      description?: string;
      shortDescription?: string;
      additionalInfo?: string;
      banner?: string | null;
      images?: string[] | null;
      startDate?: string;
      endDate?: string;
      slug?: string;
    },
  ) {
    const client = await this.databaseService.getPoolClient();
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    try {
      await client.query('BEGIN');

      // 1. Проверяем, существует ли акция
      const {
        rows: [promo],
      } = await client.query<{ id: number }>(
        `SELECT id FROM promos WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!promo) throw new NotFoundException('Акция не найдена');

      // 2. Проверяем новый слаг (если передан)
      if (updateData.slug) {
        const { rows: existingPromo } = await client.query<{ id: number }>(
          `SELECT id FROM promos WHERE slug = $1 AND id != $2`,
          [updateData.slug, id],
        );
        if (existingPromo.length > 0) {
          throw new Error('Слаг уже занят другой акцией');
        }
      }

      // 3. Обновляем основные поля
      await client.query(
        `UPDATE promos SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        "shortDescription" = COALESCE($3, "shortDescription"),
        "additionalInfo" = COALESCE($4, "additionalInfo"),
        banner = COALESCE($5, banner), 
        "startDate" = COALESCE($6, "startDate"),
        "endDate" = COALESCE($7, "endDate"),
        slug = COALESCE($8, slug)
      WHERE id = $9`,
        [
          updateData.title,
          updateData.description,
          updateData.shortDescription || null,
          updateData.additionalInfo || null,
          updateData.banner
            ? updateData.banner.replace(`${domain}/`, '')
            : null,
          updateData.startDate,
          updateData.endDate,
          updateData.slug,
          id,
        ],
      );

      // 4. Обработка изображений (если переданы)
      if (updateData.images !== undefined) {
        // Получаем текущие изображения
        const { rows: currentImages } = await client.query<{ url: string }>(
          `SELECT url FROM promo_images WHERE "promoId" = $1`,
          [id],
        );

        const currentUrls = currentImages.map((img) => img.url);

        // Если images === null, оставляем текущие
        const targetImages =
          updateData.images === null ? currentUrls : updateData.images || [];

        // Удаляем домен для сравнения
        const cleanCurrent = currentUrls.map((url) =>
          url.replace(`${domain}/`, ''),
        );
        const cleanTarget = targetImages.map((url) =>
          url.replace(`${domain}/`, ''),
        );

        // Определяем разницу
        const toAdd = cleanTarget.filter((url) => !cleanCurrent.includes(url));
        const toRemove = cleanCurrent.filter(
          (url) => !cleanTarget.includes(url),
        );

        // Удаляем старые
        if (toRemove.length > 0) {
          await client.query(
            `DELETE FROM promo_images 
           WHERE "promoId" = $1 AND url = ANY($2)`,
            [id, toRemove],
          );
        }

        // Добавляем новые
        if (toAdd.length > 0) {
          const values = toAdd
            .map((url, index) => `(${id}, '${url}', ${index + 1})`)
            .join(',');

          await client.query(
            `INSERT INTO promo_images ("promoId", url, position)
           VALUES ${values}`,
          );
        }

        // Обновляем позиции
        await Promise.all(
          cleanTarget.map((url, index) =>
            client.query(
              `UPDATE promo_images SET position = $1
             WHERE "promoId" = $2 AND url = $3`,
              [index + 1, id, url],
            ),
          ),
        );
      }

      await client.query('COMMIT');
      return { success: true };
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error('Ошибка при обновлении акции');
    } finally {
      client.release();
    }
  }

  async delete(id: number) {
    const client = await this.databaseService.getPoolClient();

    try {
      const currentImagesResponse = await client.query(
        `SELECT url FROM promo_images WHERE "promoId" = $1`,
        [id],
      );
      const currentImages = currentImagesResponse.rows.map((row) => row.url);

      for (const imageUrl of currentImages) {
        const fileKey = imageUrl.split('/').pop();
        await this.filesService.deleteFile(fileKey);
      }

      await this.removeImagesFromPromo(client, id);

      const databaseResponse = await client.query(
        `DELETE FROM promos WHERE id = $1`,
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

  private async removeImagesFromPromo(client: PoolClient, promoId: number) {
    return client.query(
      `
          DELETE FROM promo_images WHERE "promoId" = $1
            `,
      [promoId],
    );
  }

  private async addImagesToPromo(
    client: PoolClient,
    promoId: number,
    images: string[] | null,
  ) {
    if (!images || images.length === 0) {
      return;
    }

    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');

    const { rows: existingImages } = await client.query(
      `SELECT url FROM promo_images WHERE "promoId" = $1`,
      [promoId],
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
          `INSERT INTO promo_images(url, position, "promoId") VALUES($1, $2, $3) RETURNING * `,
          [image, position, promoId],
        );
      }
      position++;
    }
  }
}

export default PromoRepository;
