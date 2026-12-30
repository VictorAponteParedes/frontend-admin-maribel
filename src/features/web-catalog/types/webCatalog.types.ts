export type WebCategory = string;

export type WebBadge = 'Más Vendido' | 'Tendencia' | 'Exclusivo' | 'Favorito' | 'Ninguno';

export interface WebProduct {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  size: string;
  costPrice: number;
  sellingPrice: number;
  webPrice?: number;
  stockQuantity: number;
  imageUrl: string;
  imageId?: string | null;
  images?: string[];
  isWebVisible: boolean;
  webCategory: WebCategory;
  webBadge?: WebBadge;
  descriptionTitle?: string;
  description?: string;
}

export interface ComboItemSelection {
  productId: string;
  productName: string;
  brand: string;
  quantity: number;
  originalPrice: number;
}

export interface WebCombo {
  id: string;
  title: string;
  kicker: string;
  description: string;
  fragranceCountLabel: string;
  items: ComboItemSelection[];
  originalPrice: number;
  price: number;
  savingsAmount: number;
  discountBadge: string;
  imageUrl: string;
  images?: string[];
  tags?: string[];
  isActive: boolean;
  createdAt: string;
}

export type WebSectionFilterMode = 'MANUAL' | 'CATEGORY' | 'DISCOUNT';

export type WebSectionIcon =
  | 'none'
  | 'sparkles'
  | 'flame'
  | 'tag'
  | 'percent'
  | 'gift'
  | 'baby'
  | 'star'
  | 'heart';

export interface WebSection {
  id: string;
  title: string;
  slug: string;
  kicker: string | null;
  subtitle: string | null;
  icon: WebSectionIcon;
  filterMode: WebSectionFilterMode;
  categoryName: string | null;
  showInHome: boolean;
  showInHeader: boolean;
  isActive: boolean;
  displayOrder: number;
  productIds: string[];
  productsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WebSectionPayload {
  title: string;
  slug?: string;
  kicker?: string;
  subtitle?: string;
  icon?: WebSectionIcon;
  filterMode: WebSectionFilterMode;
  categoryName?: string;
  showInHome: boolean;
  showInHeader: boolean;
  isActive: boolean;
  displayOrder: number;
  productIds?: string[];
}
