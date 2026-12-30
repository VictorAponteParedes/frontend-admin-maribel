import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, UserPlus, Shield, ShieldAlert, UserCheck, Mail, Lock, User as UserIcon } from 'lucide-react';
import { ControlledInput, Button } from '@/components/ui';
import { useTranslation } from '@/locale';
import type { UserRole } from '@/store/useAuthStore';
import type { User, CreateUserData, UpdateUserData } from '../types/user.types';

export interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToEdit?: User | null;
  onSubmit: (data: CreateUserData | UpdateUserData) => Promise<boolean>;
  isSubmitting?: boolean;
}

interface UserFormData {
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  userToEdit,
  onSubmit,
  isSubmitting = false,
}) => {
  const { t } = useTranslation('users');
  const isEditing = Boolean(userToEdit);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UserFormData>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'STAFF',
    },
    mode: 'onTouched',
  });

  const selectedRole = watch('role');

  useEffect(() => {
    if (userToEdit) {
      reset({
        fullName: userToEdit.fullName,
        email: userToEdit.email,
        password: '',
        role: userToEdit.role,
      });
    } else {
      reset({
        fullName: '',
        email: '',
        password: '',
        role: 'STAFF',
      });
    }
  }, [userToEdit, isOpen, reset]);

  if (!isOpen) return null;

  const handleFormSubmit = async (data: UserFormData) => {
    let success = false;
    if (isEditing) {
      success = await onSubmit({
        fullName: data.fullName,
        role: data.role,
      });
    } else {
      success = await onSubmit({
        fullName: data.fullName,
        email: data.email,
        password: data.password || '',
        role: data.role,
      });
    }

    if (success) {
      reset();
      onClose();
    }
  };

  const roleOptions: Array<{
    id: UserRole;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
  }> = [
    {
      id: 'STAFF',
      title: t('formModal.roles.STAFF.title'),
      description: t('formModal.roles.STAFF.description'),
      icon: UserCheck,
      accentColor: 'border-emerald-500 bg-emerald-50/50 text-emerald-900',
    },
    {
      id: 'MANAGER',
      title: t('formModal.roles.MANAGER.title'),
      description: t('formModal.roles.MANAGER.description'),
      icon: Shield,
      accentColor: 'border-blue-500 bg-blue-50/50 text-blue-900',
    },
    {
      id: 'ADMIN',
      title: t('formModal.roles.ADMIN.title'),
      description: t('formModal.roles.ADMIN.description'),
      icon: ShieldAlert,
      accentColor: 'border-purple-500 bg-purple-50/50 text-purple-900',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl border border-stone-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Encabezado */}
        <div className="p-5 sm:p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-maribel-100 text-maribel-800 rounded-2xl">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">
                {isEditing ? t('formModal.editTitle') : t('formModal.createTitle')}
              </h3>
              <p className="text-xs text-stone-500">
                {isEditing ? t('formModal.editSubtitle') : t('formModal.createSubtitle')}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-600 rounded-xl hover:bg-stone-100 transition-colors"
            aria-label={t('formModal.closeAriaLabel')}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-5">
          <ControlledInput
            control={control}
            name="fullName"
            label={t('formModal.fullNameLabel')}
            placeholder={t('formModal.fullNamePlaceholder')}
            leftIcon={<UserIcon className="w-4 h-4 text-stone-400" />}
            rules={{
              required: t('formModal.fullNameRequired'),
              minLength: {
                value: 3,
                message: t('formModal.fullNameMinLength'),
              },
            }}
          />

          <ControlledInput
            control={control}
            name="email"
            label={t('formModal.emailLabel')}
            placeholder={t('formModal.emailPlaceholder')}
            disabled={isEditing}
            leftIcon={<Mail className="w-4 h-4 text-stone-400" />}
            rules={{
              required: t('formModal.emailRequired'),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t('formModal.emailInvalid'),
              },
            }}
            helperText={isEditing ? t('formModal.emailHelperEdit') : undefined}
          />

          {!isEditing && (
            <ControlledInput
              control={control}
              name="password"
              type="password"
              label={t('formModal.passwordLabel')}
              placeholder={t('formModal.passwordPlaceholder')}
              leftIcon={<Lock className="w-4 h-4 text-stone-400" />}
              rules={{
                required: t('formModal.passwordRequired'),
                minLength: {
                  value: 6,
                  message: t('formModal.passwordMinLength'),
                },
              }}
            />
          )}

          {/* Selector de Rol */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-semibold text-stone-700">
              {t('formModal.roleSectionLabel')}
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {roleOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = selectedRole === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setValue('role', opt.id, { shouldValidate: true })}
                    className={`cursor-pointer rounded-2xl p-3.5 border transition-all flex items-start gap-3 ${
                      isSelected
                        ? opt.accentColor + ' shadow-xs ring-1 ring-offset-0 ring-maribel-500'
                        : 'border-stone-200 bg-white hover:bg-stone-50/80 text-stone-700'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                        isSelected ? 'bg-white shadow-2xs' : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-serif">{opt.title}</span>
                        {isSelected && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider bg-maribel-700 text-white px-2 py-0.5 rounded-full">
                            {t('formModal.selectedBadge')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                        {opt.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.role && (
              <span className="text-xs text-rose-500">{errors.role.message}</span>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t('formModal.cancelButton')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              {isEditing ? t('formModal.saveButton') : t('formModal.createButton')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
