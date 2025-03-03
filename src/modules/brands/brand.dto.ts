import { IsNotEmpty, IsString } from 'class-validator';

class BrandDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export default BrandDto;
