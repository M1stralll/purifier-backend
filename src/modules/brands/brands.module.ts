import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsService } from './brands.service';
import { BrandsRepository } from './brands.repository';
import { BrandsQueryRepository } from './brands-query.repository';
import BrandsController from './brands.controller';
import { Brand } from './entities/brand.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Brand, Product])],
  controllers: [BrandsController],
  providers: [BrandsService, BrandsRepository, BrandsQueryRepository],
  exports: [BrandsService],
})
export class BrandsModule {}
