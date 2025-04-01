import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { substringDomain } from 'src/utils/substringDomain';

export class PromoDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @Transform(({ value }) => value.map(substringDomain))
  images?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? substringDomain(value) : value,
  )
  banner?: string; // Баннер (для больших картинок)

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
