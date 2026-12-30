import { Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import lazyLoad from '@/utils/lazyLoad';
import { PrivateLayout } from '../../navigation/PrivateLayout';
import { RoutesView } from '../../navigation/routes';
import type { RouteConfig } from '../../navigation/types';
import { LoadingSpinner } from '@/components/ui';
import { useTranslation } from '@/locale';
import { SettingsPlaceholderScreen } from './screens/SettingsPlaceholderScreen';

const StoreSettingsScreen = lazyLoad(() =>
  import('./screens/SettingsScreen').then((module) => ({
    default: module.StoreSettingsScreen,
  }))
);

const InventorySettingsScreen = lazyLoad(() =>
  import('./screens/InventorySettingsScreen').then((module) => ({
    default: module.InventorySettingsScreen,
  }))
);

const ShippingSettingsScreen = lazyLoad(() =>
  import('./screens/ShippingSettingsScreen').then((module) => ({
    default: module.ShippingSettingsScreen,
  }))
);

const SettingsRouteLoader: React.FC<{ messageKey: 'store' | 'inventory' | 'shipping' }> = ({
  messageKey,
}) => {
  const { t } = useTranslation('settings');
  return <LoadingSpinner fullScreen message={t(`loading.${messageKey}`)} />;
};

const WhatsAppSettingsPlaceholder: React.FC = () => {
  const { t } = useTranslation('settings');
  return (
    <SettingsPlaceholderScreen
      title={t('whatsapp.title')}
      description={t('whatsapp.description')}
      icon={MessageSquare}
      bulletPoints={[
        t('whatsapp.bullets.welcome'),
        t('whatsapp.bullets.maps'),
        t('whatsapp.bullets.directLink'),
      ]}
    />
  );
};

export const SETTINGS_ROUTES: RouteConfig[] = [
  {
    path: RoutesView.SETTINGS,
    element: <Navigate to={RoutesView.SETTINGS_STORE} replace />,
    isProtected: true,
    requiredRole: 'ADMIN',
  },
  {
    path: RoutesView.SETTINGS_STORE,
    element: (
      <PrivateLayout>
        <Suspense fallback={<SettingsRouteLoader messageKey="store" />}>
          <StoreSettingsScreen />
        </Suspense>
      </PrivateLayout>
    ),
    isProtected: true,
    requiredRole: 'ADMIN',
  },
  {
    path: RoutesView.SETTINGS_INVENTORY,
    element: (
      <PrivateLayout>
        <Suspense fallback={<SettingsRouteLoader messageKey="inventory" />}>
          <InventorySettingsScreen />
        </Suspense>
      </PrivateLayout>
    ),
    isProtected: true,
    requiredRole: 'ADMIN',
  },
  {
    path: RoutesView.SETTINGS_SHIPPING,
    element: (
      <PrivateLayout>
        <Suspense fallback={<SettingsRouteLoader messageKey="shipping" />}>
          <ShippingSettingsScreen />
        </Suspense>
      </PrivateLayout>
    ),
    isProtected: true,
    requiredRole: 'ADMIN',
  },
  {
    path: RoutesView.SETTINGS_WHATSAPP,
    element: (
      <PrivateLayout>
        <WhatsAppSettingsPlaceholder />
      </PrivateLayout>
    ),
    isProtected: true,
    requiredRole: 'ADMIN',
  },
];

export default SETTINGS_ROUTES;
