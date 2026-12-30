import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Truck,
  Package,
  Users,
  Settings,
  Store,
  Boxes,
  Globe,
  Tags,
  Tag,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useOrdersStore } from '@/store/useOrdersStore';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useSettingsStore } from '@/features/settings/store/useSettingsStore';
import { useSidebarStore } from '@/store/useSidebarStore';
import { RoutesView } from '@/navigation/routes';
import { useTranslation } from '@/locale';
import { Permission } from '@/types/permissions';
import { NavItemConfig } from '../types';

export const useSidebarNav = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasPermission, hasRole } = useAuthStore();
  const { orders, metrics, fetchMetrics } = useOrdersStore();
  const { products, fetchProducts } = useInventoryStore();
  const lowStockThreshold = useSettingsStore(
    (state) => state.settings.lowStockThreshold ?? 5
  );
  const { isCollapsed, toggleCollapse, isMobileOpen, closeMobile } = useSidebarStore();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    [RoutesView.CATEGORIES]: true,
    [RoutesView.SETTINGS_STORE]: true,
  });

  const toggleGroup = (path: string) => {
    setExpandedGroups((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  useEffect(() => {
    fetchMetrics();
    if (products.length === 0) {
      fetchProducts();
    }
  }, [fetchMetrics, fetchProducts, products.length]);

  const pendingOrdersCount = useMemo(
    () => metrics.pendingCount || orders.filter((o) => o.status === 'PENDING').length,
    [metrics.pendingCount, orders]
  );

  const criticalStockCount = useMemo(
    () => products.filter((p) => p.stock <= lowStockThreshold).length,
    [products, lowStockThreshold]
  );

  const isClassificationActive = useMemo(
    () =>
      location.pathname === RoutesView.CATEGORIES ||
      location.pathname.startsWith(`${RoutesView.CATEGORIES}/`) ||
      location.pathname === RoutesView.PRODUCT_BADGES ||
      location.pathname.startsWith(`${RoutesView.PRODUCT_BADGES}/`),
    [location.pathname]
  );

  const isSettingsActive = useMemo(
    () =>
      location.pathname === RoutesView.SETTINGS ||
      location.pathname.startsWith(`${RoutesView.SETTINGS}/`),
    [location.pathname]
  );

  useEffect(() => {
    if (isClassificationActive) {
      setExpandedGroups((prev) => ({ ...prev, [RoutesView.CATEGORIES]: true }));
    }
    if (isSettingsActive) {
      setExpandedGroups((prev) => ({ ...prev, [RoutesView.SETTINGS_STORE]: true }));
    }
  }, [isClassificationActive, isSettingsActive]);

  const handleLogout = () => {
    closeMobile();
    logout();
    navigate(RoutesView.LOGIN);
  };

  const handleNavClick = () => {
    closeMobile();
  };

  const rawNavItems: NavItemConfig[] = useMemo(
    () => [
      {
        path: RoutesView.DASHBOARD,
        label: t('nav.dashboard'),
        icon: LayoutDashboard,
        requiredPermission: Permission.DASHBOARD_VIEW,
        isActive: location.pathname === RoutesView.DASHBOARD,
      },
      {
        path: RoutesView.SALES,
        label: t('nav.sales'),
        icon: ShoppingBag,
        requiredPermission: Permission.SALES_VIEW,
        isActive:
          location.pathname === RoutesView.SALES ||
          location.pathname.startsWith(`${RoutesView.SALES}/`),
      },
      {
        path: RoutesView.ORDERS,
        label: t('nav.orders'),
        icon: Truck,
        badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
        requiredPermission: Permission.ORDERS_VIEW,
        isActive:
          location.pathname === RoutesView.ORDERS ||
          location.pathname.startsWith(`${RoutesView.ORDERS}/`),
      },
      {
        path: RoutesView.PRODUCTS,
        label: t('nav.inventory'),
        icon: Package,
        badge: criticalStockCount > 0 ? criticalStockCount : undefined,
        requiredPermission: Permission.PRODUCTS_VIEW,
        isActive:
          location.pathname === RoutesView.PRODUCTS ||
          location.pathname.startsWith(`${RoutesView.PRODUCTS}/`),
      },
      {
        path: RoutesView.CATEGORIES,
        label: 'Clasificación',
        icon: Tags,
        requiredPermission: Permission.CATEGORIES_MANAGE,
        isActive: isClassificationActive,
        subItems: [
          {
            path: RoutesView.CATEGORIES,
            label: t('nav.categories'),
            icon: Tags,
            requiredPermission: Permission.CATEGORIES_MANAGE,
            isActive:
              location.pathname === RoutesView.CATEGORIES ||
              location.pathname.startsWith(`${RoutesView.CATEGORIES}/`),
          },
          {
            path: RoutesView.PRODUCT_BADGES,
            label: 'Etiquetas de Productos',
            icon: Tag,
            requiredPermission: Permission.CATEGORIES_MANAGE,
            isActive:
              location.pathname === RoutesView.PRODUCT_BADGES ||
              location.pathname.startsWith(`${RoutesView.PRODUCT_BADGES}/`),
          },
        ],
      },
      {
        path: RoutesView.WEB_CATALOG,
        label: t('nav.webCatalog'),
        icon: Globe,
        requiredPermission: Permission.SETTINGS_VIEW,
        isActive:
          location.pathname === RoutesView.WEB_CATALOG ||
          location.pathname.startsWith(`${RoutesView.WEB_CATALOG}/`),
      },
      {
        path: RoutesView.CUSTOMERS,
        label: t('nav.customers'),
        icon: Users,
        requiredPermission: Permission.CUSTOMERS_VIEW,
        isActive:
          location.pathname === RoutesView.CUSTOMERS ||
          location.pathname.startsWith(`${RoutesView.CUSTOMERS}/`),
      },
      {
        path: RoutesView.USERS,
        label: t('nav.users'),
        icon: ShieldCheck,
        requiredRole: 'ADMIN',
        isActive:
          location.pathname === RoutesView.USERS ||
          location.pathname.startsWith(`${RoutesView.USERS}/`),
      },
      {
        path: RoutesView.SETTINGS_STORE,
        label: t('nav.settings'),
        icon: Settings,
        requiredRole: 'ADMIN',
        isActive: isSettingsActive,
        subItems: [
          {
            path: RoutesView.SETTINGS_STORE,
            label: t('nav.settingsStore'),
            icon: Store,
            requiredRole: 'ADMIN',
            isActive:
              location.pathname === RoutesView.SETTINGS_STORE ||
              location.pathname === RoutesView.SETTINGS,
          },
          {
            path: RoutesView.SETTINGS_INVENTORY,
            label: t('nav.settingsInventory'),
            icon: Boxes,
            requiredRole: 'ADMIN',
            isActive: location.pathname === RoutesView.SETTINGS_INVENTORY,
          },
          {
            path: RoutesView.SETTINGS_SHIPPING,
            label: t('nav.settingsShipping'),
            icon: Truck,
            requiredRole: 'ADMIN',
            isActive: location.pathname === RoutesView.SETTINGS_SHIPPING,
          },
        ],
      },
    ],
    [
      location.pathname,
      pendingOrdersCount,
      criticalStockCount,
      isClassificationActive,
      isSettingsActive,
      t,
    ]
  );

  const navItems: NavItemConfig[] = useMemo(() => {
    return rawNavItems
      .filter((item) => {
        if (item.requiredPermission && !hasPermission(item.requiredPermission)) {
          return false;
        }
        if (item.requiredRole && !hasRole(item.requiredRole)) {
          return false;
        }
        return true;
      })
      .map((item) => {
        if (!item.subItems) return item;
        const visibleSubItems = item.subItems.filter((sub) => {
          if (sub.requiredPermission && !hasPermission(sub.requiredPermission)) {
            return false;
          }
          if (sub.requiredRole && !hasRole(sub.requiredRole)) {
            return false;
          }
          return true;
        });
        return { ...item, subItems: visibleSubItems };
      })
      .filter((item) => {
        if (item.subItems && item.subItems.length === 0) {
          return false;
        }
        return true;
      });
  }, [rawNavItems, hasPermission, hasRole]);

  return {
    state: {
      user,
      isCollapsed,
      isMobileOpen,
      expandedGroups,
      navItems,
    },
    actions: {
      toggleCollapse,
      closeMobile,
      toggleGroup,
      handleLogout,
      handleNavClick,
    },
  };
};
