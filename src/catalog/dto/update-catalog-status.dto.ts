import { IsEnum } from 'class-validator';
import { CatalogItemStatus } from '../entities/catalog-item.entity';

export class UpdateCatalogStatusDto {
  @IsEnum(CatalogItemStatus)
  status: CatalogItemStatus;
}
