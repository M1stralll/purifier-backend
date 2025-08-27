import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsBoolean,
} from 'class-validator';
import { substringDomain } from '../../../utils/substringDomain';

export class NewsDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  shortDescription: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @Transform(({ value }) => value.map(substringDomain))
  images?: string[];

  @IsNotEmpty()
  @IsDateString()
  createDate?: string;

  @IsBoolean()
  @IsNotEmpty()
  withCatalogButton: boolean;
}
