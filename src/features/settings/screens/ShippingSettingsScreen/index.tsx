import React, { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  Search,
  MapPin,
  Save,
  ArrowLeft,
  Loader2,
  Building2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { RoutesView } from '@/navigation/routes';
import { formatGuarani, parseGuarani } from '@/utils/formatters';
import { useTranslation } from '@/locale';
import { useLocationsStore } from '../../store/useLocationsStore';
import { CityRow } from './CityRow';
import { AddCityForm } from './AddCityForm';

export const ShippingSettingsScreen: React.FC = () => {
  const { t } = useTranslation('settings');
  const navigate = useNavigate();
  const {
    departments,
    isLoading,
    fetchDepartments,
    updateDepartment,
    createCity,
    updateCity,
    deleteCity,
  } = useLocationsStore();

  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [deptSearch, setDeptSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [deptFeeInput, setDeptFeeInput] = useState('');
  const [isSavingDept, setIsSavingDept] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    if (!selectedDeptId && departments.length > 0) {
      setSelectedDeptId(departments[0].id);
    }
  }, [departments, selectedDeptId]);

  const selectedDept = useMemo(
    () => departments.find((d) => d.id === selectedDeptId) || departments[0] || null,
    [departments, selectedDeptId]
  );

  useEffect(() => {
    if (selectedDept) {
      setDeptFeeInput(formatGuarani(selectedDept.defaultDeliveryFee));
      setCitySearch('');
    }
  }, [selectedDept?.id, selectedDept?.defaultDeliveryFee]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const filteredCities = useMemo(() => {
    if (!selectedDept) return [];
    const q = citySearch.trim().toLowerCase();
    if (!q) return selectedDept.cities;
    return selectedDept.cities.filter((c) => c.name.toLowerCase().includes(q));
  }, [selectedDept, citySearch]);

  const deptFeeNumeric = parseGuarani(deptFeeInput);
  const deptFeeChanged =
    selectedDept !== null && deptFeeNumeric !== selectedDept.defaultDeliveryFee;

  const handleSaveDeptFee = async () => {
    if (!selectedDept || !deptFeeChanged || isSavingDept) return;
    setIsSavingDept(true);
    try {
      await updateDepartment(selectedDept.id, {
        defaultDeliveryFee: deptFeeNumeric,
      });
    } finally {
      setIsSavingDept(false);
    }
  };

  const handleToggleDeptActive = async (deptId: string, next: boolean) => {
    await updateDepartment(deptId, { isActive: next });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <span>{t('breadcrumb.system')}</span>
            <span>/</span>
            <span>{t('breadcrumb.settings')}</span>
            <span>/</span>
            <span className="text-maribel-700 font-semibold">
              {t('breadcrumb.shipping')}
            </span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-maribel-700" />
            <span>{t('shipping.title')}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {t('shipping.subtitle')}
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => navigate(RoutesView.SETTINGS_STORE)}
          leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
        >
          {t('common.goToStoreSettings')}
        </Button>
      </div>

      {isLoading && departments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 py-16 flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-6 h-6 animate-spin text-maribel-700" />
          <span className="text-xs font-medium">
            {t('shipping.loading')}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna Izquierda: Lista de Departamentos */}
          <div className="lg:col-span-4 bg-white border border-stone-200/80 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-maribel-700" />
                <span>{t('shipping.departmentsTitle', { count: departments.length })}</span>
              </h2>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                placeholder={t('shipping.searchDepartmentPlaceholder')}
                className="w-full pl-8 pr-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-maribel-700"
              />
            </div>

            <div className="max-h-[600px] overflow-y-auto space-y-1.5 pr-1">
              {filteredDepartments.map((dept) => {
                const isSelected = selectedDept?.id === dept.id;
                const activeCitiesCount = dept.cities.filter((c) => c.isActive).length;

                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedDeptId(dept.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'border-maribel-700 bg-rose-50/70 shadow-2xs'
                        : 'border-stone-200/70 bg-white hover:bg-stone-50'
                    } ${!dept.isActive ? 'opacity-60' : ''}`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {dept.name}
                      </p>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {t('shipping.citiesCount', { active: activeCitiesCount, total: dept.cities.length })}{' '}
                        <strong className="text-stone-700">
                          Gs. {formatGuarani(dept.defaultDeliveryFee)}
                        </strong>
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        dept.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {dept.isActive ? t('shipping.statusActive') : t('shipping.statusInactive')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Columna Derecha: Detalle del Departamento y sus Ciudades */}
          {selectedDept && (
            <div className="lg:col-span-8 space-y-5">
              {/* Tarjeta de configuración del Departamento */}
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-maribel-700">
                      {selectedDept.code}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-stone-900">
                      {selectedDept.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-stone-600">
                      {selectedDept.isActive
                        ? t('shipping.shippingEnabled')
                        : t('shipping.departmentDisabled')}
                    </span>
                    <ToggleSwitch
                      checked={selectedDept.isActive}
                      onChange={(next) =>
                        handleToggleDeptActive(selectedDept.id, next)
                      }
                      size="md"
                      activeColor="bg-emerald-600"
                      ariaLabel={t('shipping.toggleDeptAriaLabel', { name: selectedDept.name })}
                    />
                  </div>
                </div>

                {/* Tarifa Base del Departamento */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-stone-800 mb-1">
                      {t('shipping.baseFeeLabel')}
                    </label>
                    <p className="text-[11px] text-stone-500">
                      {t('shipping.baseFeeDesc', { name: selectedDept.name })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="relative w-40">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                        Gs.
                      </span>
                      <input
                        type="text"
                        value={deptFeeInput}
                        onChange={(e) =>
                          setDeptFeeInput(
                            formatGuarani(parseGuarani(e.target.value))
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveDeptFee();
                          }
                        }}
                        className="w-full pl-9 pr-3 py-2 text-sm font-bold bg-stone-50 border border-stone-300 rounded-xl text-stone-900 focus:bg-white focus:outline-none focus:border-maribel-700"
                      />
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={handleSaveDeptFee}
                      disabled={!deptFeeChanged || isSavingDept}
                      isLoading={isSavingDept}
                      leftIcon={<Save className="w-4 h-4" />}
                    >
                      {t('common.save')}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Ciudades del Departamento */}
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-maribel-700" />
                    <span>
                      {t('shipping.citiesTitle', {
                        name: selectedDept.name,
                        count: selectedDept.cities.length,
                      })}
                    </span>
                  </h3>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      placeholder={t('shipping.filterCityPlaceholder')}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-maribel-700"
                    />
                  </div>
                </div>

                {/* Formulario para agregar nueva ciudad */}
                <AddCityForm
                  departmentId={selectedDept.id}
                  departmentName={selectedDept.name}
                  onAddCity={createCity}
                />

                {/* Lista de ciudades */}
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {filteredCities.map((city) => (
                    <CityRow
                      key={city.id}
                      city={city}
                      departmentDefaultFee={selectedDept.defaultDeliveryFee}
                      onUpdateCity={(cityId, payload) =>
                        updateCity(selectedDept.id, cityId, payload)
                      }
                      onDeleteCity={(cityId) =>
                        deleteCity(selectedDept.id, cityId)
                      }
                    />
                  ))}

                  {filteredCities.length === 0 && (
                    <div className="py-8 text-center text-xs text-stone-400">
                      {t('shipping.emptyCities')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ShippingSettingsScreen;
