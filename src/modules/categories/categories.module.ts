import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesRepository } from './categories.repository';
import { CategoriesQueryRepository } from './categories-query.repository';
import { CategoriesService } from './categories.service';
import CategoriesController from './categories.controller';
import { ConfigModule } from '@nestjs/config';
import { FilesModule } from '../files/files.module';
import { Category } from './entities/category.entity';
import { SubCategory } from '../subCategories/entities/subcategory.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [
    ConfigModule,
    FilesModule,
    TypeOrmModule.forFeature([Category, SubCategory, Product]),
  ],
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    CategoriesRepository,
    CategoriesQueryRepository,
  ],
})
export class CategoriesModule {}
