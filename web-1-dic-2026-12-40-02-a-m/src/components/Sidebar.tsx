import React from 'react';
import { useControlCenter } from '../context/ControlCenterContext';
import { NavRoute } from '../types/clicSeguro';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  path: NavRoute;
  label: string;
  icon: string;
  isAlert?: boolean;
}> = [
  { path: 'inicio-dashboard', label: 'Inicio / Dashboard', icon: 'dashboard' },
  { path: 'monitoreo-de-nodos', label: 'Monitoreo de Nodos', icon: 'router' },
  { path: 'mapa-de-cobertura', label: 'Mapa de Cobertura', icon: 'map' },
  {
    path: 'alertas-de-emergencia',
    label: 'Alertas de Emergencia',
    icon: 'notifications_active',
    isAlert: true,
  },
  {
    path: 'gestion-de-emergencias',
    label: 'Gestión de Emergencias',
    icon: 'assignment_turned_in',
  },
  { path: 'historial-de-eventos', label: 'Historial de Eventos', icon: 'history' },
  { path: 'usuarios-y-operadores', label: 'Usuarios y Operadores', icon: 'badge' },
  {
    path: 'reportes-y-estadisticas',
    label: 'Reportes y Estadísticas',
    icon: 'analytics',
  },
  {
    path: 'configuracion-del-sistema',
    label: 'Configuración del Sistema',
    icon: 'settings',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const {
    activeRoute,
    setActiveRoute,
    nodes,
    incident,
    highContrast,
    toggleHighContrast,
    setSimulationDrillOpen,
  } = useControlCenter();

  const activeAlertsCount = incident.closed
    ? nodes.filter((n) => n.status === 'sos').length
    : Math.max(1, nodes.filter((n) => n.status === 'sos').length);

  const handleSelect = (path: NavRoute) => {
    setActiveRoute(path);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-primary/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between select-none transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col overflow-y-auto custom-scrollbar">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between bg-surface-container-low shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('inicio-dashboard')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-secondary rounded-lg"
            >
              <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm shrink-0">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="11.5" r="2.2" fill="#8ef8bc" />
                  <path
                    d="M8.5 8.5C9.4 7.6 10.6 7 12 7C13.4 7 14.6 7.6 15.5 8.5"
                    stroke="#84d0f8"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.5 6.5C8 5.1 9.9 4.3 12 4.3C14.1 4.3 16 5.1 17.5 6.5"
                    stroke="#84d0f8"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-base font-bold text-primary leading-tight tracking-tight whitespace-nowrap">
                  CLIC SEGURO
                </span>
                <span className="text-[11px] font-bold tracking-[0.04em] text-on-surface-variant leading-none uppercase whitespace-nowrap">
                  Centro de Control
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Quick Panic Shortcut Widget */}
          <div className="px-4 py-1">
            <button
              type="button"
              onClick={() => setSimulationDrillOpen(true)}
              title="Abrir simulador de Pánico Rápido (Atajo: Espacio + S)"
              className="w-full p-2 bg-surface-container hover:bg-surface-container-high rounded-lg flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-base">
                  keyboard
                </span>
                <span className="text-[11px] font-bold tracking-[0.03em] text-on-surface-variant whitespace-nowrap">
                  Pánico Rápido:
                </span>
              </div>
              <kbd className="px-1.5 py-0.5 bg-error text-on-error rounded text-[11px] font-bold shadow-sm whitespace-nowrap">
                Espacio + SOS
              </kbd>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 px-4 py-2" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelect(item.path)}
                  className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-colors text-left ${
                    isActive
                      ? 'bg-primary text-on-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        item.isAlert && !isActive ? 'text-error' : ''
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="text-[13.5px] font-semibold tracking-[0.01em] truncate">
                      {item.label}
                    </span>
                  </div>
                  {item.isAlert && activeAlertsCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-error text-on-error text-[11px] font-bold rounded-full tabular-nums shrink-0">
                      {activeAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="p-4 flex flex-col gap-2 bg-surface-container-low shrink-0">
          <button
            type="button"
            onClick={toggleHighContrast}
            aria-pressed={highContrast}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors ${
              highContrast
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">contrast</span>
              <span className="text-xs font-semibold">Alto Contraste</span>
            </div>
            <span
              className={`text-[11px] font-bold ${
                highContrast ? 'text-tertiary-fixed' : 'text-on-surface-variant'
              }`}
            >
              {highContrast ? 'ON' : 'A11y'}
            </span>
          </button>

          <div className="flex flex-col gap-0.5 pt-1">
            <span className="text-[11px] text-on-surface-variant font-bold">
              Clic Seguro v2.4 Enterprise
            </span>
            <span className="text-xs text-on-surface-variant">
              Nodo Central #01 (Parque Nac.)
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
