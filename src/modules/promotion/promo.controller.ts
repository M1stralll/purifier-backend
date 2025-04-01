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
import { PromoDto } from './dto/promo.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Promotion')
@Controller('promotion')
export class PromoController {
  constructor(private readonly promoService: PromoService) {}

  @Get()
  async getAll(
    @Query('orderBy') orderBy = 'createdAt',
    @Query('sort') sort?: 'ASC' | 'DESC', // Опциональный параметр
    @Query('page') page = 1,
    @Query('limit') limit = 12,
  ) {
    return this.promoService.getAll({
      orderBy,
      sort: sort || 'DESC', // Если sort не передан, будет использоваться 'DESC'
      page: Number(page),
      limit: Number(limit),
    });
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.promoService.getBySlug(slug);
  }

  @Post()
  async create(@Body() dto: PromoDto) {
    return this.promoService.create(dto);
  }

  @Patch(':slug')
  async update(@Param('slug') slug: string, @Body() dto: PromoDto) {
    return this.promoService.update(slug, dto);
  }

  @Delete(':slug')
  async delete(@Param('slug') slug: string) {
    return this.promoService.delete(slug);
  }
}
