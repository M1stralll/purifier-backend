import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import all entities
import { Brand } from './modules/brands/entities/brand.entity';
import { Category } from './modules/categories/entities/category.entity';
import { SubCategory } from './modules/subCategories/entities/subcategory.entity';
import { Product } from './modules/products/entities/product.entity';
import { ProductImage } from './modules/products/entities/product-image.entity';
import { News } from './modules/news/entities/news.entity';
import { NewsImage } from './modules/news/entities/news-image.entity';
import { User } from './modules/users/entities/user.entity';
import { Promotion } from './modules/promotion/entities/promotion.entity';
import { Maintenance } from './modules/maintenance/entities/maintenance.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT) || 5432,
  username: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'password',
  database: process.env.POSTGRES_DB || 'purifier',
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
  migrations: ['src/migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  synchronize: false, // Always false for migrations
  logging: process.env.NODE_ENV === 'development',
});
