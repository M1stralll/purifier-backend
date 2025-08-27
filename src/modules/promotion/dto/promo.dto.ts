import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
} from 'class-validator';
import { substringDomain } from '../../../utils/substringDomain';
import { ORDER } from '../../../utils/orderParams';

export class PromoDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  additionalInfo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => value?.map(substringDomain) || [])
  images?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? substringDomain(value) : value,
  )
  banner?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class GetPromotionsQuery {
  @ApiProperty({ required: false, default: 'createdAt' })
  @IsString()
  @IsOptional()
  orderBy?: string = 'createdAt';

  @ApiProperty({ required: false, enum: ORDER, default: ORDER.DESC })
  @IsOptional()
  sort?: ORDER = ORDER.DESC;

  @ApiProperty({ required: false, default: 1 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => Number(value))
  page?: number = 1;

  @ApiProperty({ required: false, default: 12 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => Number(value))
  limit?: number = 12;
}
