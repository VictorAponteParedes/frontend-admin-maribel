import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSettingsStore, DEFAULT_STORE_SETTINGS } from '../store/useSettingsStore';
import { StoreGeneralSettings } from '../types/settings.types';
import { toast } from '@/store/useToastStore';
import { useTranslation } from '@/locale';

export const useSettingsForm = () => {
  const { t } = useTranslation('settings');
  const {
    settings,
    isLoading,
    fetchSettings,
    saveSettings,
    resetToDefaults,
  } = useSettingsStore();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isDirty, isSubmitting, errors },
  } = useForm<StoreGeneralSettings>({
    defaultValues: settings,
    mode: 'onTouched',
  });

  // Cargar configuración real del backend al montar
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Sincronizar el formulario cuando lleguen los datos del backend
  useEffect(() => {
    reset(settings);
  }, [settings, reset]);

  const watchedValues = watch();

  const onSubmit = async (data: StoreGeneralSettings) => {
    try {
      await saveSettings(data);
      reset(data);
      toast.success(
        t('toasts.settingsSavedTitle'),
        t('toasts.settingsSavedMessage')
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('toasts.saveErrorFallback');
      toast.error(t('toasts.saveErrorTitle'), message);
    }
  };

  const handleReset = async () => {
    if (window.confirm(t('store.resetConfirm'))) {
      await resetToDefaults();
      reset(DEFAULT_STORE_SETTINGS);
      toast.info(
        t('toasts.resetSuccessTitle'),
        t('toasts.resetSuccessMessage')
      );
    }
  };

  const handleLogoChange = async (newLogoUrl: string) => {
    setValue('logoUrl', newLogoUrl, { shouldDirty: true });
    try {
      await saveSettings({ logoUrl: newLogoUrl });
      toast.success(
        t('toasts.logoUpdatedTitle'),
        t('toasts.logoUpdatedMessage')
      );
    } catch {
      toast.error(t('toasts.logoSaveErrorTitle'), t('toasts.logoSaveErrorMessage'));
    }
  };

  const handleResetLogo = async () => {
    setValue('logoUrl', DEFAULT_STORE_SETTINGS.logoUrl, { shouldDirty: true });
    try {
      await saveSettings({ logoUrl: DEFAULT_STORE_SETTINGS.logoUrl });
      toast.info(t('toasts.logoResetTitle'), t('toasts.logoResetMessage'));
    } catch {
      toast.error(t('toasts.logoSaveErrorTitle'), t('toasts.logoResetErrorMessage'));
    }
  };

  return {
    form: {
      control,
      handleSubmit,
      watchedValues,
      isDirty,
      isSubmitting: isSubmitting || isLoading,
      errors,
    },
    actions: {
      onSubmit,
      handleReset,
      handleLogoChange,
      handleResetLogo,
    },
  };
};
