import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import { RoutesView } from '@/navigation/routes';
import { useTranslation } from '@/locale';
import { LoginFormData } from '../types/auth.types';
import { authService } from '../services/auth.service';

export const useLoginForm = () => {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form = useForm<LoginFormData>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onTouched',
  });

  const { control, handleSubmit, reset } = form;

  // Garantizar que los campos arranquen 100% vacíos sin precargas residuales
  useEffect(() => {
    reset({
      email: '',
      password: '',
    });
    setRememberMe(false);
  }, [reset]);

  const handleSupportClick = () => {
    toast.info(t('toasts.supportTitle'), t('toasts.supportMessage'));
  };

  const handleForgotPassword = () => {
    toast.info(t('toasts.forgotPasswordTitle'), t('toasts.forgotPasswordMessage'));
  };

  const handleLoginSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const response = await authService.login(data);

      login(response.user, response.token, response.refreshToken);

      toast.success(t('toasts.welcomeTitle'), t('toasts.welcomeMessage'));
      navigate(RoutesView.DASHBOARD);
    } catch (error: unknown) {
      const serverMessage =
        axios.isAxiosError<{ message?: string }>(error) && error.response?.data?.message
          ? error.response.data.message
          : t('toasts.authErrorFallback');
      toast.error(t('toasts.accessDeniedTitle'), serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    control,
    handleSubmit,
    isLoading,
    showPassword,
    rememberMe,
    setRememberMe,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    actions: {
      handleSupportClick,
      handleForgotPassword,
      handleLoginSubmit,
    },
  };
};
