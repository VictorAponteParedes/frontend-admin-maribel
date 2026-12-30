import { httpClient } from '@/lib/httpClient';
import {
  BankDetail,
  PaymentMethodConfig,
  StoreGeneralSettings,
} from '../types/settings.types';

export interface BackendWebSettings {
  id: number;
  tradeName?: string;
  tagline?: string | null;
  storeBio?: string;
  legalName?: string;
  taxId?: string;
  whatsappNumber?: string;
  phoneCountryCode?: string | null;
  businessPhone?: string;
  storeAddress?: string;
  city?: string;
  country?: string;
  mapsUrl?: string;
  storeLatitude?: number | null;
  storeLongitude?: number | null;
  openingHours?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  logoUrl?: string;
  footerCopyright?: string;
  announcementText?: string;
  announcementActive?: boolean;
  freeShippingThreshold?: number;
  giftWrapText?: string | null;
  showStockInWeb?: boolean;
  lowStockThreshold?: number;
  blockOutOfStockOrders?: boolean;
  bankDetails?: BankDetail[] | null;
  paymentMethods?: PaymentMethodConfig[] | null;
  deliveryRates?: Array<{
    city: string;
    cost: number;
  }>;
}

const parseOptionalCoord = (
  val: number | string | null | undefined
): number | null | undefined => {
  if (val === undefined) return undefined;
  if (val === null || val === '') return null;
  const parsed = Number(val);
  return Number.isNaN(parsed) ? null : parsed;
};

export const mapBackendSettingsToStoreSettings = (
  raw: BackendWebSettings
): StoreGeneralSettings => {
  return {
    tradeName: raw.tradeName ?? '',
    tagline: raw.tagline ?? '',
    storeBio: raw.storeBio ?? '',
    legalName: raw.legalName ?? '',
    taxId: raw.taxId ?? '',
    whatsappNumber: raw.whatsappNumber ?? '',
    phoneCountryCode: raw.phoneCountryCode ?? '',
    businessPhone: raw.businessPhone ?? '',
    address: raw.storeAddress ?? '',
    city: raw.city ?? '',
    country: raw.country ?? '',
    mapsUrl: raw.mapsUrl ?? '',
    storeLatitude:
      raw.storeLatitude !== undefined && raw.storeLatitude !== null
        ? Number(raw.storeLatitude)
        : null,
    storeLongitude:
      raw.storeLongitude !== undefined && raw.storeLongitude !== null
        ? Number(raw.storeLongitude)
        : null,
    openingHours: raw.openingHours ?? '',
    instagramUrl: raw.instagramUrl ?? '',
    facebookUrl: raw.facebookUrl ?? '',
    tiktokUrl: raw.tiktokUrl ?? '',
    logoUrl: raw.logoUrl ?? '',
    footerCopyright: raw.footerCopyright ?? '',
    announcementText: raw.announcementText ?? '',
    announcementActive: Boolean(raw.announcementActive ?? false),
    freeShippingThreshold:
      raw.freeShippingThreshold !== undefined && raw.freeShippingThreshold !== null
        ? Number(raw.freeShippingThreshold)
        : 0,
    giftWrapText: raw.giftWrapText ?? '',
    showStockInWeb:
      raw.showStockInWeb !== undefined ? Boolean(raw.showStockInWeb) : true,
    lowStockThreshold:
      raw.lowStockThreshold !== undefined && raw.lowStockThreshold !== null
        ? Number(raw.lowStockThreshold)
        : 5,
    blockOutOfStockOrders:
      raw.blockOutOfStockOrders !== undefined
        ? Boolean(raw.blockOutOfStockOrders)
        : true,
    bankDetails: Array.isArray(raw.bankDetails) ? raw.bankDetails : [],
    paymentMethods: Array.isArray(raw.paymentMethods) ? raw.paymentMethods : [],
  };
};

export const settingsService = {
  fetchSettings: async (): Promise<StoreGeneralSettings> => {
    const response = await httpClient.get('/web-settings');
    const data = response.data?.data || response.data;
    const settingsRaw: BackendWebSettings = data.settings || data;
    return mapBackendSettingsToStoreSettings(settingsRaw);
  },

  updateSettings: async (
    data: Partial<StoreGeneralSettings>
  ): Promise<StoreGeneralSettings> => {
    const payload: Partial<BackendWebSettings> = {
      tradeName: data.tradeName,
      tagline: data.tagline,
      storeBio: data.storeBio,
      legalName: data.legalName,
      taxId: data.taxId,
      whatsappNumber: data.whatsappNumber,
      phoneCountryCode: data.phoneCountryCode,
      businessPhone: data.businessPhone,
      storeAddress: data.address,
      city: data.city,
      country: data.country,
      mapsUrl: data.mapsUrl,
      storeLatitude: parseOptionalCoord(data.storeLatitude),
      storeLongitude: parseOptionalCoord(data.storeLongitude),
      openingHours: data.openingHours,
      instagramUrl: data.instagramUrl,
      facebookUrl: data.facebookUrl,
      tiktokUrl: data.tiktokUrl,
      logoUrl: data.logoUrl,
      footerCopyright: data.footerCopyright,
      announcementText: data.announcementText,
      announcementActive: data.announcementActive,
      freeShippingThreshold:
        data.freeShippingThreshold !== undefined
          ? Number(data.freeShippingThreshold)
          : undefined,
      giftWrapText: data.giftWrapText,
      showStockInWeb: data.showStockInWeb,
      lowStockThreshold:
        data.lowStockThreshold !== undefined
          ? Number(data.lowStockThreshold)
          : undefined,
      blockOutOfStockOrders: data.blockOutOfStockOrders,
      bankDetails: data.bankDetails,
      paymentMethods: data.paymentMethods,
    };

    const response = await httpClient.patch('/web-settings', payload);
    const updated = response.data?.data || response.data;
    return mapBackendSettingsToStoreSettings(updated);
  },
};
