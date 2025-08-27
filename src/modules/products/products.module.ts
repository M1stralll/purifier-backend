import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthenticationModule } from '../authentication/authentication.module';
import { FilesModule } from '../files/files.module';
import ProductsRepository from './products.repository';
import { ProductsQueryRepository } from './products-query.repository';
import { ProductsService } from './products.service';
import ProductsController from './products.controller';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductImage]),
    ConfigModule,
    AuthenticationModule,
    FilesModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository, ProductsQueryRepository],
  exports: [ProductsService],
})
export class ProductsModule {}
