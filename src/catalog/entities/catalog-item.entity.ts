export enum CatalogItemStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class CatalogItem {
  id: string;
  title: string;
  description: string;
  category?: string;
  tags?: string[];
  score: number;
  status: CatalogItemStatus;
  createdAt: string;
  updatedAt: string;

  constructor(partial: Partial<CatalogItem>) {
    Object.assign(this, partial);
  }
}
