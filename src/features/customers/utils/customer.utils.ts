import { useSettingsStore } from '@/features/settings/store/useSettingsStore';

export const cleanPhoneNumber = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

export const isValidPhoneNumber = (phone: string): boolean => {
  const digits = cleanPhoneNumber(phone);
  return digits.length >= 7;
};

export const buildCustomerWhatsAppUrl = (phone: string): string => {
  const clean = cleanPhoneNumber(phone);
  const cleanCode = (
    useSettingsStore.getState().settings.phoneCountryCode || ''
  ).replace(/\D/g, '');

  let internationalNumber = clean;
  if (cleanCode) {
    if (clean.startsWith('0')) {
      internationalNumber = `${cleanCode}${clean.replace(/^0+/, '')}`;
    } else if (!clean.startsWith(cleanCode)) {
      internationalNumber = `${cleanCode}${clean}`;
    }
  }

  return `https://wa.me/${internationalNumber}`;
};
