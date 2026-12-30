import { httpClient } from '@/lib/httpClient';
import { StoreGeneralSettings } from '../types/settings.types';

export interface BackendWebSettings {
  id: number;
  tradeName?: string;
  storeBio?: string;
  legalName?: string;
  taxId?: string;
  whatsappNumber?: string;
  businessPhone?: string;
  storeAddress?: string;
  city?: string;
  country?: string;
  mapsUrl?: string;
  openingHours?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  logoUrl?: string;
  footerCopyright?: string;
  announcementText?: string;
  announcementActive?: boolean;
  freeShippingThreshold?: number;
  showStockInWeb?: boolean;
  lowStockThreshold?: number;
  blockOutOfStockOrders?: boolean;
  bankDetails?: Array<{
    bank: string;
    accountType: string;
    accountNumber: string;
    holder: string;
    ruc: string;
  }>;
  deliveryRates?: Array<{
    city: string;
    cost: number;
  }>;
}

export const mapBackendSettingsToStoreSettings = (
  raw: BackendWebSettings
): StoreGeneralSettings => {
  return {
    tradeName: raw.tradeName ?? '',
    storeBio: raw.storeBio ?? '',
    legalName: raw.legalName ?? '',
    taxId: raw.taxId ?? '',
    whatsappNumber: raw.whatsappNumber ?? '',
    businessPhone: raw.businessPhone ?? '',
    address: raw.storeAddress ?? '',
    city: raw.city ?? '',
    country: raw.country ?? '',
    mapsUrl: raw.mapsUrl ?? '',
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
      storeBio: data.storeBio,
      legalName: data.legalName,
      taxId: data.taxId,
      whatsappNumber: data.whatsappNumber,
      businessPhone: data.businessPhone,
      storeAddress: data.address,
      city: data.city,
      country: data.country,
      mapsUrl: data.mapsUrl,
      openingHours: data.openingHours,
      instagramUrl: data.instagramUrl,
      facebookUrl: data.facebookUrl,
      tiktokUrl: data.tiktokUrl,
      logoUrl: data.logoUrl,
      footerCopyright: data.footerCopyright,
      announcementText: data.announcementText,
      announcementActive: data.announcementActive,
      freeShippingThreshold: data.freeShippingThreshold,
      showStockInWeb: data.showStockInWeb,
      lowStockThreshold: data.lowStockThreshold,
      blockOutOfStockOrders: data.blockOutOfStockOrders,
    };

    const response = await httpClient.patch('/web-settings', payload);
    const updated = response.data?.data || response.data;
    return mapBackendSettingsToStoreSettings(updated);
  },
};
