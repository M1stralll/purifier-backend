import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Brand } from '../modules/brands/entities/brand.entity';
import { Category } from '../modules/categories/entities/category.entity';
import { SubCategory } from '../modules/subCategories/entities/subcategory.entity';
import { Product } from '../modules/products/entities/product.entity';
import { ProductImage } from '../modules/products/entities/product-image.entity';
import { News } from '../modules/news/entities/news.entity';
import { NewsImage } from '../modules/news/entities/news-image.entity';
import { User } from '../modules/users/entities/user.entity';
import { Promotion } from '../modules/promotion/entities/promotion.entity';
import { Maintenance } from '../modules/maintenance/entities/maintenance.entity';

/**
 * TypeORM configuration factory
 */
export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('POSTGRES_HOST'),
  port: configService.get('POSTGRES_PORT'),
  username: configService.get('POSTGRES_USER'),
  password: configService.get('POSTGRES_PASSWORD'),
  database: configService.get('POSTGRES_DB'),
  entities: [
    Brand,
    Category,
    SubCategory,
    Product,
    ProductImage,
    News,
    NewsImage,
    User,
    Promotion,
    Maintenance,
  ],
  synchronize: false, // Never use true in production - we have existing DB
  logging: configService.get('NODE_ENV') === 'development',
  autoLoadEntities: true,
  migrations: ['dist/migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  migrationsRun: false, // Don't auto-run migrations on startup
});
