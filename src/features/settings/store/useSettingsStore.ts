import { create } from 'zustand';
import { StoreGeneralSettings } from '../types/settings.types';
import { settingsService } from '../services/settings.service';

const STORAGE_KEY = 'maribel_store_general_settings';

export const DEFAULT_STORE_SETTINGS: StoreGeneralSettings = {
  tradeName: '',
  tagline: '',
  storeBio: '',
  legalName: '',
  taxId: '',
  whatsappNumber: '',
  phoneCountryCode: '',
  businessPhone: '',
  address: '',
  city: '',
  country: '',
  mapsUrl: '',
  storeLatitude: null,
  storeLongitude: null,
  openingHours: '',
  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
  logoUrl: '',
  footerCopyright: '',
  announcementText: '',
  announcementActive: false,
  freeShippingThreshold: 0,
  giftWrapText: '',
  showStockInWeb: true,
  lowStockThreshold: 5,
  blockOutOfStockOrders: true,
  bankDetails: [],
  paymentMethods: [],
};

const loadInitialSettings = (): StoreGeneralSettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(saved) };
    }
  } catch (error) {
    console.error('Error loading store settings from localStorage', error);
  }
  return DEFAULT_STORE_SETTINGS;
};

interface SettingsState {
  settings: StoreGeneralSettings;
  isLoading: boolean;
  error: string | null;
  fetchSettings: (force?: boolean) => Promise<void>;
  saveSettings: (
    newSettings: Partial<StoreGeneralSettings>
  ) => Promise<StoreGeneralSettings>;
  resetToDefaults: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: loadInitialSettings(),
  isLoading: false,
  error: null,

  fetchSettings: async (force = false) => {
    // Si ya cargó y no es forzado, no volver a pedir
    if (!force && get().isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const serverSettings = await settingsService.fetchSettings();
      set({ settings: serverSettings, isLoading: false });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serverSettings));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al cargar configuración';
      set({ error: message, isLoading: false });
    }
  },

  saveSettings: async (newSettings) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await settingsService.updateSettings(newSettings);
      set({ settings: updated, isLoading: false });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al guardar configuración';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  resetToDefaults: async () => {
    try {
      await settingsService.updateSettings(DEFAULT_STORE_SETTINGS);
    } catch {
      // Ignorar si falla la red al resetear
    }
    localStorage.removeItem(STORAGE_KEY);
    set({ settings: DEFAULT_STORE_SETTINGS });
  },
}));
