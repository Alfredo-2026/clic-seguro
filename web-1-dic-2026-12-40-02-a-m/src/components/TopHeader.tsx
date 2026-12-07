import React, { useState, useRef, useEffect } from 'react';
import { ASSET_IMAGES } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    nodes,
    incident,
    liveLogs,
    alarmActive,
    toggleAlarm,
    setActiveRoute,
    openNodeDrawer,
    lockSession,
  } = useControlCenter();

  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const onlineNodesCount = nodes.filter(
    (n) => n.status !== 'sin-comunicacion'
  ).length;
  const activeAlertsCount = incident.closed
    ? nodes.filter((n) => n.status === 'sos').length
    : Math.max(1, nodes.filter((n) => n.status === 'sos').length);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-4 lg:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú lateral"
          className="lg:hidden p-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high"
        >
          <span className="material-symbols-outlined text-lg">menu</span>
        </button>

        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-tertiary-fixed text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
          <span className="w-2 h-2 rounded-full bg-tertiary-fixed animate-pulse shrink-0" />
          <span>
            GATEWAY CONECTADO • 915 MHz • {onlineNodesCount} Nodos en línea
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            setActiveRoute(
              activeAlertsCount > 0 ? 'alertas-de-emergencia' : 'inicio-dashboard'
            )
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shadow-sm transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
            activeAlertsCount > 0
              ? 'bg-error text-on-error hover:opacity-95'
              : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">
            {activeAlertsCount > 0 ? 'e911_emergency' : 'verified_user'}
          </span>
          <span className="tabular-nums">
            {activeAlertsCount > 0
              ? `${activeAlertsCount} Alerta Activa`
              : 'Sin Alertas Activas'}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          type="button"
          onClick={toggleAlarm}
          title="Control de Alarma Sonora"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            alarmActive
              ? 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              : 'bg-surface-variant text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[18px] ${
              alarmActive ? 'text-secondary' : 'text-outline'
            }`}
          >
            {alarmActive ? 'volume_up' : 'volume_off'}
          </span>
          <span className="hidden md:inline">
            Alarma: {alarmActive ? 'Activa' : 'Silenciada'}
          </span>
        </button>

        {/* Notifications Popover */}
        <div className="relative flex items-center" ref={notifRef}>
          <button
            type="button"
            aria-label="Centro de notificaciones"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((prev) => !prev)}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors relative cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">
              notifications
            </span>
            {activeAlertsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-2xl border border-outline-variant/40 overflow-hidden z-50">
              <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Notificaciones Recientes
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setActiveRoute('historial-de-eventos');
                  }}
                  className="text-xs font-semibold text-secondary hover:underline"
                >
                  Ver todo
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-surface-container">
                {liveLogs.slice(0, 4).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      const match = entry.nodeId.match(/CS-\d+/);
                      if (match) openNodeDrawer(match[0]);
                      setNotifOpen(false);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-surface-container-low transition-colors flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          entry.category === 'sos'
                            ? 'text-error'
                            : entry.category === 'bateria'
                            ? 'text-secondary'
                            : 'text-primary'
                        }`}
                      >
                        {entry.title}
                      </span>
                      <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                        {entry.time}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface line-clamp-2">
                      {entry.description}
                    </p>
                    <span className="text-[11px] text-on-surface-variant">
                      {entry.nodeId} · {entry.metaLeft}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Operator Profile */}
        <div className="flex items-center gap-2 pl-1">
          {!avatarError ? (
            <img
              alt="Valeria Morales"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-surface-container"
              src={ASSET_IMAGES.operatorAvatar}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
              VM
            </div>
          )}
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-on-surface leading-tight whitespace-nowrap">
              Valeria Morales
            </span>
            <span className="text-[11px] text-on-surface-variant leading-none whitespace-nowrap">
              Operadora de Emergencias (Nivel 2)
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={lockSession}
          title="Cerrar Sesión"
          aria-label="Cerrar Sesión"
          className="p-2 rounded-lg text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
        </button>
      </div>
    </header>
  );
};
