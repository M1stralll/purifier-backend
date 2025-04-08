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
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { NewsService } from './news.service';
import { NewsDto } from './dto/news.dto';

@ApiTags('News')
@Controller()
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('news')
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
    return this.newsService.getAll({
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
    return this.newsService.getBySlug(slug);
  }

  @Post('news')
  async create(@Body() dto: NewsDto) {
    return this.newsService.create(dto);
  }

  @Patch('news/:id')
  async update(@Param('id') id: number, @Body() dto: NewsDto) {
    return this.newsService.update(id, dto);
  }

  @Delete('news/:id')
  async delete(@Param('id') id: number) {
    return this.newsService.delete(id);
  }
}
