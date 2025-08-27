import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PromoService } from './promo.service';
import { PromoDto, GetPromotionsQuery } from './dto/promo.dto';
import { JwtAuthGuard } from '../authentication/jwt-authentication.guard';

@ApiTags('Promotion')
@Controller()
@UseInterceptors(ClassSerializerInterceptor)
export class PromoController {
  constructor(private readonly promoService: PromoService) {}

  @Get('promotions')
  async getAll(@Query() query: GetPromotionsQuery) {
    return this.promoService.getAll(query);
  }

  @Get('promotion/:slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.promoService.getBySlug(slug);
  }

  @Post('promotion')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: PromoDto) {
    return this.promoService.create(dto);
  }

  @Patch('promotion/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: number, @Body() dto: PromoDto) {
    return this.promoService.update(id, dto);
  }

  @Delete('promotion/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: number) {
    return this.promoService.delete(id);
  }
}
