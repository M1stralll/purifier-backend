import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { substringDomain } from 'src/utils/substringDomain';

export class SubCategoryDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @Transform(({ value }) => substringDomain(value))
  image: string;

  @IsNumber()
  @IsNotEmpty()
  categoryId: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  slug: string;
}
