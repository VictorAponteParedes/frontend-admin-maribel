import React, { useState } from 'react';
import {
  ShieldAlert,
  Shield,
  UserCheck,
  Check,
  X,
  ShoppingBag,
  Package,
  Truck,
  Users,
  Settings,
  ShieldCheck,
  BarChart3,
  Layers,
} from 'lucide-react';
import type { UserRole } from '@/store/useAuthStore';
import { useTranslation } from '@/locale';

interface RoleCapability {
  module: string;
  icon: React.ComponentType<{ className?: string }>;
  actions: Array<{
    name: string;
    description: string;
    admin: boolean;
    manager: boolean;
    staff: boolean;
  }>;
}

export const RolesMatrixView: React.FC = () => {
  const { t } = useTranslation('users');
  const [selectedRoleTab, setSelectedRoleTab] = useState<UserRole | 'ALL'>('ALL');

  const rolesInfo: Record<
    UserRole,
    {
      title: string;
      subtitle: string;
      icon: React.ComponentType<{ className?: string }>;
      color: string;
      badgeBg: string;
      badgeText: string;
      description: string;
      idealFor: string;
    }
  > = {
    ADMIN: {
      title: t('rolesMatrix.roles.ADMIN.title'),
      subtitle: t('rolesMatrix.roles.ADMIN.subtitle'),
      icon: ShieldAlert,
      color: 'border-purple-300 bg-purple-50/40 text-purple-900',
      badgeBg: 'bg-purple-100',
      badgeText: 'text-purple-800',
      description: t('rolesMatrix.roles.ADMIN.description'),
      idealFor: t('rolesMatrix.roles.ADMIN.idealFor'),
    },
    MANAGER: {
      title: t('rolesMatrix.roles.MANAGER.title'),
      subtitle: t('rolesMatrix.roles.MANAGER.subtitle'),
      icon: Shield,
      color: 'border-blue-300 bg-blue-50/40 text-blue-900',
      badgeBg: 'bg-blue-100',
      badgeText: 'text-blue-800',
      description: t('rolesMatrix.roles.MANAGER.description'),
      idealFor: t('rolesMatrix.roles.MANAGER.idealFor'),
    },
    STAFF: {
      title: t('rolesMatrix.roles.STAFF.title'),
      subtitle: t('rolesMatrix.roles.STAFF.subtitle'),
      icon: UserCheck,
      color: 'border-emerald-300 bg-emerald-50/40 text-emerald-900',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      description: t('rolesMatrix.roles.STAFF.description'),
      idealFor: t('rolesMatrix.roles.STAFF.idealFor'),
    },
  };

  const capabilities: RoleCapability[] = [
    {
      module: t('rolesMatrix.modules.sales.title'),
      icon: ShoppingBag,
      actions: [
        {
          name: t('rolesMatrix.modules.sales.actions.register.name'),
          description: t('rolesMatrix.modules.sales.actions.register.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.sales.actions.history.name'),
          description: t('rolesMatrix.modules.sales.actions.history.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.sales.actions.void.name'),
          description: t('rolesMatrix.modules.sales.actions.void.description'),
          admin: true,
          manager: true,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.inventory.title'),
      icon: Package,
      actions: [
        {
          name: t('rolesMatrix.modules.inventory.actions.view.name'),
          description: t('rolesMatrix.modules.inventory.actions.view.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.inventory.actions.create.name'),
          description: t('rolesMatrix.modules.inventory.actions.create.description'),
          admin: true,
          manager: true,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.inventory.actions.stockEntry.name'),
          description: t('rolesMatrix.modules.inventory.actions.stockEntry.description'),
          admin: true,
          manager: true,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.inventory.actions.delete.name'),
          description: t('rolesMatrix.modules.inventory.actions.delete.description'),
          admin: true,
          manager: false,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.webCatalog.title'),
      icon: Layers,
      actions: [
        {
          name: t('rolesMatrix.modules.webCatalog.actions.combosManage.name'),
          description: t('rolesMatrix.modules.webCatalog.actions.combosManage.description'),
          admin: true,
          manager: true,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.webCatalog.actions.combosDelete.name'),
          description: t('rolesMatrix.modules.webCatalog.actions.combosDelete.description'),
          admin: true,
          manager: false,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.webCatalog.actions.categories.name'),
          description: t('rolesMatrix.modules.webCatalog.actions.categories.description'),
          admin: true,
          manager: true,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.orders.title'),
      icon: Truck,
      actions: [
        {
          name: t('rolesMatrix.modules.orders.actions.view.name'),
          description: t('rolesMatrix.modules.orders.actions.view.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.orders.actions.updateStatus.name'),
          description: t('rolesMatrix.modules.orders.actions.updateStatus.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.orders.actions.delete.name'),
          description: t('rolesMatrix.modules.orders.actions.delete.description'),
          admin: true,
          manager: false,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.customers.title'),
      icon: Users,
      actions: [
        {
          name: t('rolesMatrix.modules.customers.actions.view.name'),
          description: t('rolesMatrix.modules.customers.actions.view.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.customers.actions.manage.name'),
          description: t('rolesMatrix.modules.customers.actions.manage.description'),
          admin: true,
          manager: true,
          staff: true,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.dashboard.title'),
      icon: BarChart3,
      actions: [
        {
          name: t('rolesMatrix.modules.dashboard.actions.daily.name'),
          description: t('rolesMatrix.modules.dashboard.actions.daily.description'),
          admin: true,
          manager: true,
          staff: true,
        },
        {
          name: t('rolesMatrix.modules.dashboard.actions.financial.name'),
          description: t('rolesMatrix.modules.dashboard.actions.financial.description'),
          admin: true,
          manager: true,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.settings.title'),
      icon: Settings,
      actions: [
        {
          name: t('rolesMatrix.modules.settings.actions.storeData.name'),
          description: t('rolesMatrix.modules.settings.actions.storeData.description'),
          admin: true,
          manager: false,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.settings.actions.campaigns.name'),
          description: t('rolesMatrix.modules.settings.actions.campaigns.description'),
          admin: true,
          manager: false,
          staff: false,
        },
      ],
    },
    {
      module: t('rolesMatrix.modules.security.title'),
      icon: ShieldCheck,
      actions: [
        {
          name: t('rolesMatrix.modules.security.actions.register.name'),
          description: t('rolesMatrix.modules.security.actions.register.description'),
          admin: true,
          manager: false,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.security.actions.roles.name'),
          description: t('rolesMatrix.modules.security.actions.roles.description'),
          admin: true,
          manager: false,
          staff: false,
        },
        {
          name: t('rolesMatrix.modules.security.actions.suspend.name'),
          description: t('rolesMatrix.modules.security.actions.suspend.description'),
          admin: true,
          manager: false,
          staff: false,
        },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      {/* Tarjetas Informativas de los 3 Roles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['ADMIN', 'MANAGER', 'STAFF'] as UserRole[]).map((roleKey) => {
          const role = rolesInfo[roleKey];
          const Icon = role.icon;
          const isSelected = selectedRoleTab === roleKey;

          return (
            <div
              key={roleKey}
              onClick={() =>
                setSelectedRoleTab(selectedRoleTab === roleKey ? 'ALL' : roleKey)
              }
              className={`rounded-3xl p-5 border cursor-pointer transition-all ${
                isSelected
                  ? role.color + ' ring-2 ring-maribel-600 shadow-sm'
                  : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`p-2.5 rounded-2xl ${
                    isSelected ? 'bg-white shadow-2xs' : role.badgeBg
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isSelected ? 'text-stone-900' : role.badgeText
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${role.badgeBg} ${role.badgeText}`}
                >
                  {role.title}
                </span>
              </div>

              <h3 className="font-serif font-bold text-stone-900 text-base">
                {role.title}
              </h3>
              <p className="text-xs text-maribel-700 font-semibold mb-2">
                {role.subtitle}
              </p>
              <p className="text-xs text-stone-600 leading-relaxed mb-3">
                {role.description}
              </p>

              <div className="pt-3 border-t border-stone-200/60">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  {t('rolesMatrix.idealFor')}
                </span>
                <span className="text-xs text-stone-700 font-medium">
                  {role.idealFor}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabla Comparativa de Capacidades */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-stone-50/50">
          <div>
            <h2 className="font-serif font-bold text-stone-900 text-lg">
              {t('rolesMatrix.matrixTitle')}
            </h2>
            <p className="text-xs text-stone-500">
              {t('rolesMatrix.matrixSubtitle')}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto bg-stone-200/60 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedRoleTab('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedRoleTab === 'ALL'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('rolesMatrix.compareAll')}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRoleTab('ADMIN')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedRoleTab === 'ADMIN'
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('rolesMatrix.tabAdmin')}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRoleTab('MANAGER')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedRoleTab === 'MANAGER'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('rolesMatrix.tabManager')}
            </button>
            <button
              type="button"
              onClick={() => setSelectedRoleTab('STAFF')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedRoleTab === 'STAFF'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('rolesMatrix.tabStaff')}
            </button>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {capabilities.map((cap) => {
            const ModuleIcon = cap.icon;

            return (
              <div key={cap.module} className="p-5 sm:p-6 space-y-4">
                {/* Cabecera del Módulo */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-stone-100 text-stone-700">
                    <ModuleIcon className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-bold text-stone-900 text-sm">
                    {cap.module}
                  </h3>
                </div>

                {/* Acciones */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-stone-400 uppercase tracking-wider text-[10px] border-b border-stone-100">
                        <th className="pb-2 font-semibold">{t('rolesMatrix.colAction')}</th>
                        {(selectedRoleTab === 'ALL' || selectedRoleTab === 'ADMIN') && (
                          <th className="pb-2 text-center w-28 text-purple-700 font-bold">
                            {t('rolesMatrix.colAdmin')}
                          </th>
                        )}
                        {(selectedRoleTab === 'ALL' || selectedRoleTab === 'MANAGER') && (
                          <th className="pb-2 text-center w-28 text-blue-700 font-bold">
                            {t('rolesMatrix.colManager')}
                          </th>
                        )}
                        {(selectedRoleTab === 'ALL' || selectedRoleTab === 'STAFF') && (
                          <th className="pb-2 text-center w-28 text-emerald-700 font-bold">
                            {t('rolesMatrix.colStaff')}
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {cap.actions.map((act) => (
                        <tr
                          key={act.name}
                          className="hover:bg-stone-50/60 transition-colors"
                        >
                          <td className="py-3 pr-4">
                            <span className="font-semibold text-stone-900 block text-xs">
                              {act.name}
                            </span>
                            <span className="text-[11px] text-stone-500 block mt-0.5">
                              {act.description}
                            </span>
                          </td>

                          {(selectedRoleTab === 'ALL' || selectedRoleTab === 'ADMIN') && (
                            <td className="py-3 text-center">
                              {act.admin ? (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-700">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-100 text-stone-400">
                                  <X className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </td>
                          )}

                          {(selectedRoleTab === 'ALL' || selectedRoleTab === 'MANAGER') && (
                            <td className="py-3 text-center">
                              {act.manager ? (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-100 text-stone-400">
                                  <X className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </td>
                          )}

                          {(selectedRoleTab === 'ALL' || selectedRoleTab === 'STAFF') && (
                            <td className="py-3 text-center">
                              {act.staff ? (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-100 text-stone-400">
                                  <X className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
