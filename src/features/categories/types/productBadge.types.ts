export interface ProductBadge {
  id: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductBadgePayload {
  name: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateProductBadgePayload {
  name?: string;
  displayOrder?: number;
  isActive?: boolean;
}
