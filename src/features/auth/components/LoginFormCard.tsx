import React from 'react';
import { Control } from 'react-hook-form';
import { User, Lock, Eye, EyeOff, ArrowRight, Globe } from 'lucide-react';
import { Button, ControlledInput } from '@/components/ui';
import { useTranslation } from '@/locale';
import { useAppConfigStore } from '@/store/useAppConfigStore';
import { LoginFormData } from '../types/auth.types';

export interface LoginFormCardProps {
  control: Control<LoginFormData>;
  isLoading: boolean;
  showPassword: boolean;
  rememberMe: boolean;
  onToggleShowPassword: () => void;
  onToggleRememberMe: (checked: boolean) => void;
  onSupportClick: () => void;
  onForgotPassword: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
}

export const LoginFormCard: React.FC<LoginFormCardProps> = ({
  control,
  isLoading,
  showPassword,
  rememberMe,
  onToggleShowPassword,
  onToggleRememberMe,
  onSupportClick,
  onForgotPassword,
  onSubmit,
}) => {
  const { t } = useTranslation('auth');
  const { language, changeLanguage } = useAppConfigStore();

  const toggleLanguage = () => {
    changeLanguage(language === 'es' ? 'en' : 'es');
  };

  return (
    <div className="md:col-span-7 bg-white p-8 lg:p-12 flex flex-col justify-between">
      <div>
        {/* Fila Superior: Acceso Seguro & Badge Sistema Activo */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-bold tracking-[0.18em] text-stone-400 uppercase select-none">
            {t('form.secureAccess')}
          </span>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-[11px] font-medium shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{t('form.systemActive')}</span>
          </div>
        </div>

        {/* Encabezado del Formulario */}
        <div className="mt-6 mb-6">
          <h2 className="text-3xl font-serif font-bold text-stone-900 tracking-tight">
            {t('form.title')}
          </h2>
          <div className="text-xs text-stone-500 mt-2 flex flex-wrap items-center gap-1.5">
            <span>{t('form.noAccessYet')}</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onSupportClick}
              className="font-semibold text-maribel-700 hover:text-maribel-800 p-0 h-auto"
            >
              {t('form.requestCredentials')}
            </Button>
          </div>
        </div>

        {/* Formulario conectado a React Hook Form sin autocompletado */}
        <form onSubmit={onSubmit} className="space-y-4" autoComplete="off">
          {/* Campo Usuario o Correo */}
          <ControlledInput
            control={control}
            name="email"
            type="email"
            label={t('form.emailLabel')}
            labelClassName="text-[10px] font-bold text-stone-600 tracking-wider uppercase"
            placeholder={t('form.emailPlaceholder')}
            autoComplete="off"
            leftIcon={<User className="w-4 h-4 text-stone-400" />}
            rules={{
              required: t('validation.emailRequired'),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t('validation.emailInvalid'),
              },
            }}
          />

          {/* Campo Contraseña con Toggle de Visibilidad */}
          <ControlledInput
            control={control}
            name="password"
            type={showPassword ? 'text' : 'password'}
            label={t('form.passwordLabel')}
            labelClassName="text-[10px] font-bold text-stone-600 tracking-wider uppercase"
            placeholder={t('form.passwordPlaceholder')}
            autoComplete="new-password"
            leftIcon={<Lock className="w-4 h-4 text-stone-400" />}
            rightIcon={
              showPassword ? (
                <EyeOff className="w-4 h-4 text-stone-400 hover:text-stone-700" />
              ) : (
                <Eye className="w-4 h-4 text-stone-400 hover:text-stone-700" />
              )
            }
            onRightIconClick={onToggleShowPassword}
            rules={{
              required: t('validation.passwordRequired'),
              minLength: {
                value: 6,
                message: t('validation.passwordMinLength'),
              },
            }}
          />

          {/* Fila de opciones: Recordar sesión y Olvidaste contraseña */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-stone-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => onToggleRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-maribel-700 accent-maribel-700 focus:ring-maribel-600 border-stone-300 cursor-pointer"
              />
              <span className="font-medium text-stone-700">{t('form.rememberMe')}</span>
            </label>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onForgotPassword}
              className="text-stone-500 hover:text-stone-800 p-0 h-auto font-medium"
            >
              {t('form.forgotPassword')}
            </Button>
          </div>

          {/* Botón Principal de Envío */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full justify-center bg-maribel-900 hover:bg-maribel-950 text-white rounded-xl py-3.5 shadow-md shadow-maribel-950/20 active:scale-[0.99] transition-all"
            >
              <span>{t('form.submitButton')}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </form>
      </div>

      {/* Pie de Página: Selección de Idioma, Enlaces y Versión */}
      <div className="pt-8 mt-6 border-t border-stone-100 flex flex-wrap items-center justify-between text-[11px] text-stone-400 gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLanguage}
            title={t('form.switchLanguageTitle')}
            className="flex items-center gap-1.5 hover:text-stone-600 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t('form.languageLabel')}</span>
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={onSupportClick}
            className="hover:text-stone-600 transition-colors"
          >
            {t('form.helpCenter')}
          </button>
        </div>

        <span className="font-mono text-stone-400">{t('form.version')}</span>
      </div>
    </div>
  );
};
