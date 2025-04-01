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
import { ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Promotion')
@Controller()
export class PromoController {
  constructor(private readonly promoService: PromoService) {}

  @Get('promotions')
  @ApiQuery({
    name: 'orderBy',
    required: false,
    example: 'createdAt',
    description: 'Поле для сортировки',
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: ['ASC', 'DESC'],
    example: 'DESC',
    description: 'Направление сортировки',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    example: 1,
    description: 'Номер страницы',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    example: 12,
    description: 'Количество элементов на странице',
  })
  async getAll(
    @Query('orderBy') orderBy = 'createdAt',
    @Query('sort') sort?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 12,
  ) {
    return this.promoService.getAll({
      orderBy,
      sort: ['ASC', 'DESC'].includes(sort as string)
        ? (sort as 'ASC' | 'DESC')
        : 'DESC',
      page: Number(page),
      limit: Number(limit),
    });
  }

  @Get('promotion/:slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.promoService.getBySlug(slug);
  }

  @Post('promotion')
  async create(@Body() dto: PromoDto) {
    return this.promoService.create(dto);
  }

  @Patch('promotion/:slug')
  async update(@Param('slug') slug: string, @Body() dto: PromoDto) {
    return this.promoService.update(slug, dto);
  }

  @Delete('promotion/:slug')
  async delete(@Param('slug') slug: string) {
    return this.promoService.delete(slug);
  }
}
