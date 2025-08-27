import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { SubCategoriesService } from './subCategories.service';
import { SubCategoryRepository } from './subcategory.repository';
import { SubCategoryQueryRepository } from './subcategory-query.repository';
import { SubCategoriesController } from './subCategories.controller';
import { SubCategory } from './entities/subcategory.entity';
import { AuthenticationModule } from '../authentication/authentication.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubCategory]),
    ConfigModule,
    AuthenticationModule,
  ],
  controllers: [SubCategoriesController],
  providers: [SubCategoriesService, SubCategoryRepository, SubCategoryQueryRepository],
  exports: [SubCategoriesService],
})
export class SubCategoriesModule {}
