import { IsString, IsOptional, IsArray, Length, MinLength } from 'class-validator';

export class CreateCatalogItemDto {
  @IsString()
  @Length(1, 200)
  title: string;

  @IsString()
  @MinLength(1)
  description: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
