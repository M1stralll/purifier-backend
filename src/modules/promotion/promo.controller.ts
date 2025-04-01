import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
} from '@nestjs/common';
import { PromoService } from './promo.service';
import { ProductDto } from '../products/dto/product.dto';

@Controller('promotion')
export class PromoController {
  constructor(private readonly promoService: PromoService) {}

  @Get()
  async getAll(
    @Query('orderBy') orderBy = 'createdAt',
    @Query('sort') sort: 'ASC' | 'DESC' = 'DESC',
    @Query('page') page = 1,
    @Query('limit') limit = 12,
  ) {
    return this.promoService.getAll({
      orderBy,
      sort,
      page: Number(page),
      limit: Number(limit),
    });
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.promoService.getBySlug(slug);
  }

  @Post()
  async create(@Body() dto: ProductDto) {
    return this.promoService.create(dto);
  }

  @Patch(':slug')
  async update(@Param('slug') slug: string, @Body() dto: ProductDto) {
    return this.promoService.update(slug, dto);
  }

  @Delete(':slug')
  async delete(@Param('slug') slug: string) {
    return this.promoService.delete(slug);
  }
}
