import { Type } from 'class-transformer';
import { IsOptional, IsString, IsNumber, Min } from 'class-validator';

export class QueryProductDto {
  @IsOptional()
  @IsString()
  readonly category?: string;

  @IsOptional()
  @Type(() => Number) // query string selalu teks, ubah dulu menjadi angka
  @IsNumber()
  @Min(0)
  readonly minPrice?: number;
}