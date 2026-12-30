export interface BankDetail {
  bank: string;
  accountType: string;
  accountNumber: string;
  holder: string;
  ruc: string;
}

export interface PaymentMethodConfig {
  code: string;
  label: string;
  description?: string;
  isActive: boolean;
}

export interface StoreGeneralSettings {
  tradeName: string;            // Nombre de la tienda visible en la web
  tagline: string;              // Subtítulo o eslogan corto bajo el logo
  storeBio: string;             // Descripción de la tienda visible en el footer
  legalName: string;            // Razón social o Nombre del Titular
  taxId: string;                // RUC / Identificación fiscal
  whatsappNumber: string;       // Número de WhatsApp oficial para consultas y pedidos
  phoneCountryCode: string;     // Código telefónico de país (ej: 595)
  businessPhone: string;        // Teléfono comercial / llamadas
  address: string;              // Dirección física del local
  city: string;                 // Ciudad / Departamento
  country: string;              // País
  mapsUrl: string;              // Enlace de Google Maps para retiros en tienda
  storeLatitude: number | string | null;  // Latitud exacta del local
  storeLongitude: number | string | null; // Longitud exacta del local
  openingHours: string;         // Horarios de atención al público
  instagramUrl: string;         // Enlace o perfil de Instagram
  facebookUrl?: string;         // Enlace de Facebook oficial (Opcional)
  tiktokUrl?: string;           // Enlace o perfil de TikTok (Opcional)
  logoUrl: string;              // Logotipo de la tienda
  footerCopyright: string;      // Texto de copyright y créditos en el footer
  announcementText: string;     // Mensaje publicitario en el cintillo superior de la web
  announcementActive: boolean;  // Estado de activación del cintillo en la web
  freeShippingThreshold?: number; // Monto mínimo para envío gratuito (Gs.)
  giftWrapText: string;         // Texto de cortesía de empaque de regalo
  showStockInWeb?: boolean;     // Mostrar o no la cantidad de stock disponible en la tienda web
  lowStockThreshold: number;    // Umbral numérico de stock crítico desde BD
  blockOutOfStockOrders?: boolean; // Bloquear pedidos/ventas sin stock disponible
  bankDetails: BankDetail[];    // Cuentas bancarias para transferencia
  paymentMethods: PaymentMethodConfig[]; // Métodos de pago habilitados en checkout
}

export type SettingsTabId = 'store' | 'inventory' | 'whatsapp' | 'users';

export type StoreSettingsTabId =
  | 'identity'
  | 'announcement'
  | 'contact'
  | 'location'
  | 'hours_social'
  | 'payments';

