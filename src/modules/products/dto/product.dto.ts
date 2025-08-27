import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { substringDomain } from '../../../utils/substringDomain';

export class ProductDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  characteristics: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  points: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  shortDescription: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  brandId: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  categoryId: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  subCategoryId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({
    required: false,
    default: 'Доставка в течение 3-5 рабочих дней',
  })
  @IsString()
  @IsOptional()
  delivery?: string = 'Доставка в течение 3-5 рабочих дней';

  @ApiProperty({ required: false, default: 'Оплата при получении или онлайн' })
  @IsString()
  @IsOptional()
  payment?: string = 'Оплата при получении или онлайн';

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => value.map(substringDomain))
  images?: string[];
}

export class GetProductsByCategoryQuery {
  @ApiProperty({ required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => Number(value))
  categoryId?: number;
}

export class GetProductsByPriceQuery {
  @ApiProperty({ required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => Number(value))
  priceMin?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => Number(value))
  priceMax?: number;
}

export class LoadMorePagination {
  @ApiProperty({ required: false })
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsOptional()
  next?: number;
}

export class SearchProductsQuery {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  search?: string;
}
