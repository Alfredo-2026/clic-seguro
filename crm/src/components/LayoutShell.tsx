import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DESIGN_ASSETS } from '../data/clicSeguroData';
import { CrmRoute, OpsRoute } from '../types';
import { ResilientImage } from './ui/ResilientImage';

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    workspace,
    opsRoute,
    crmRoute,
    navigateToOps,
    navigateToCrm,
    highContrast,
    setHighContrast,
    alerts,
    tickets,
    notifications,
    markAllNotificationsRead,
    toast,
    showToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const activeAlertsCount = alerts.filter((a) => a.status !== 'Archivada').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'Cerrada' && t.status !== 'Resuelta').length + 12;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const opsNavItems: {
    id: OpsRoute;
    label: string;
    icon: string;
    badge?: string;
    badgeTone?: 'mono' | 'error';
  }[] = [
    { id: 'dashboard-principal', label: 'Dashboard Principal', icon: 'space_dashboard' },
    { id: 'monitoreo-de-nodos', label: 'Monitoreo de Nodos', icon: 'sensors', badge: 'ESP32', badgeTone: 'mono' },
    { id: 'mapa-de-cobertura', label: 'Mapa de Cobertura', icon: 'hub' },
    {
      id: 'alertas-de-emergencia',
      label: 'Alertas de Emergencia',
      icon: 'emergency_home',
      badge: String(activeAlertsCount),
      badgeTone: 'error',
    },
    { id: 'gestion-de-incidentes', label: 'Gestión de Incidentes', icon: 'assignment_late' },
    { id: 'historial-de-eventos', label: 'Historial de Eventos', icon: 'receipt_long' },
    { id: 'usuarios-y-operadores', label: 'Usuarios y Operadores', icon: 'badge' },
    { id: 'configuracion-del-sistema', label: 'Configuración Sistema', icon: 'tune' },
  ];

  const crmSections: {
    heading: string;
    items: { id: CrmRoute; label: string; icon: string; badge?: string }[];
  }[] = [
    {
      heading: 'Principal',
      items: [{ id: 'resumen-crm', label: 'Resumen CRM', icon: 'dashboard' }],
    },
    {
      heading: 'Entidades y Contactos',
      items: [
        { id: 'clientes-y-organizaciones', label: 'Clientes y Organizaciones', icon: 'domain' },
        { id: 'contactos-y-usuarios', label: 'Contactos y Usuarios', icon: 'group' },
      ],
    },
    {
      heading: 'Gestión Operativa CRM',
      items: [
        {
          id: 'seguimiento-de-incidencias',
          label: 'Seguimiento de Incidencias',
          icon: 'report_problem',
          badge: String(openTicketsCount),
        },
        { id: 'solicitudes-y-atencion', label: 'Solicitudes y Atención', icon: 'support_agent' },
        { id: 'comunicaciones-e-historial', label: 'Comunicaciones e Historial', icon: 'forum' },
      ],
    },
    {
      heading: 'Calidad y Fidelización',
      items: [
        { id: 'satisfaccion-y-feedback', label: 'Satisfacción y Feedback', icon: 'sentiment_satisfied' },
        { id: 'soporte-postimplementacion', label: 'Soporte Postimplementación', icon: 'build' },
        { id: 'fidelizacion-y-continuidad', label: 'Fidelización y Continuidad', icon: 'loyalty' },
        { id: 'reportes-y-analisis-crm', label: 'Reportes y Análisis CRM', icon: 'insights' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-surface font-sans text-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-primary/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-primary-container z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.08)] transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {workspace === 'ops' ? (
          <>
            <div className="flex flex-col flex-1 min-h-0">
              {/* Brand Header */}
              <div className="h-16 px-4 flex items-center gap-2.5 bg-primary shrink-0">
                <ResilientImage
                  src={DESIGN_ASSETS.logoUrl}
                  alt="Logo Oficial CLIC SEGURO"
                  className="h-8 w-8 object-contain"
                  fallbackType="logo"
                />
                <div className="flex flex-col">
                  <span className="text-[16px] font-semibold text-on-primary tracking-wide leading-none uppercase">
                    CLIC SEGURO
                  </span>
                  <span className="text-[11px] font-bold text-on-primary-container tracking-wider uppercase mt-0.5">
                    Red LoRa Emergencia
                  </span>
                </div>
              </div>

              {/* Console Chip */}
              <div className="px-4 py-2">
                <div className="px-2.5 py-1 rounded bg-surface-container-highest/10 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-on-primary-container uppercase">
                    Consola Operativa
                  </span>
                  <span className="font-mono text-[11px] text-secondary-fixed tabular-nums">
                    ESP32-MESH v2.4
                  </span>
                </div>
              </div>

              {/* Ops Nav Links */}
              <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
                {opsNavItems.map((item) => {
                  const isActive = opsRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        navigateToOps(item.id);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded text-left transition-colors text-[14px] font-semibold whitespace-nowrap ${
                        isActive
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'text-on-primary-container hover:bg-surface-container-highest/20 hover:text-on-primary'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`material-symbols-outlined text-[20px] shrink-0 ${
                            item.id === 'alertas-de-emergencia' && !isActive ? 'text-error-container' : ''
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && item.badgeTone === 'mono' && (
                        <span className="font-mono text-[11px] text-secondary-fixed bg-surface-container-highest/20 px-1.5 py-0.5 rounded shrink-0">
                          {item.badge}
                        </span>
                      )}
                      {item.badge && item.badgeTone === 'error' && Number(item.badge) > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-error text-on-error font-mono text-[11px] font-bold tabular-nums shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Ops Status + Switch to CRM */}
            <div className="p-4 bg-primary space-y-2.5 shrink-0">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-surface-container-highest/10">
                <span className="text-[11px] font-bold text-on-primary-container">Canal LoRa</span>
                <span className="font-mono text-[11px] text-tertiary-fixed font-semibold tabular-nums">
                  CH_01 | 915.0
                </span>
              </div>
              <div className="flex items-center justify-between text-on-primary-container text-[11px] font-bold px-1">
                <span>Mesh Hops Activos</span>
                <span className="font-mono text-[11px] text-on-primary tabular-nums">14 Nodos</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigateToCrm('resumen-crm');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold hover:bg-secondary/90 transition-colors shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">domain</span>
                <span>Módulo CRM &amp; Clientes</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col h-full overflow-hidden">
              {/* CRM Brand Header */}
              <div className="p-5 flex items-center gap-2.5 bg-primary/20 shrink-0">
                <div className="w-9 h-9 rounded bg-secondary flex items-center justify-center text-on-secondary shadow-sm shrink-0">
                  <span className="material-symbols-outlined text-[22px]">shield_with_heart</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[14px] font-semibold text-surface tracking-wide uppercase">
                    CLIC SEGURO
                  </span>
                  <span className="font-mono text-[11px] text-secondary-container tracking-wider uppercase">
                    Módulo CRM LoRa
                  </span>
                </div>
              </div>

              <div className="px-4 py-2 shrink-0">
                <div className="bg-primary/40 px-2.5 py-1.5 rounded flex items-center justify-between text-on-primary-container">
                  <span className="font-mono text-[11px] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-tertiary-fixed"></span>
                    RED LORA V3.2
                  </span>
                  <span className="font-mono text-[11px] text-primary-fixed-dim">915 MHz</span>
                </div>
              </div>

              {/* CRM Nav Sections */}
              <nav className="flex-1 px-2 py-1 overflow-y-auto space-y-0.5">
                {crmSections.map((section) => (
                  <div key={section.heading}>
                    <div className="px-2.5 pt-2.5 pb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-on-primary-container">
                        {section.heading}
                      </span>
                    </div>
                    {section.items.map((item) => {
                      const isActive = crmRoute === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            navigateToCrm(item.id);
                            setMobileMenuOpen(false);
                          }}
                          aria-current={isActive ? 'page' : undefined}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-left transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-secondary text-on-secondary text-[14px] font-semibold shadow-sm'
                              : 'text-primary-fixed-dim hover:bg-primary hover:text-surface text-[13px] font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="material-symbols-outlined text-[18px] shrink-0">
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 bg-error text-on-error rounded font-mono text-[11px] font-bold tabular-nums shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>

              {/* CRM Sidebar Footer: Return to LoRa Monitoring */}
              <div className="p-4 bg-primary/30 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    navigateToOps('dashboard-principal');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold hover:bg-primary transition-colors shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">radar</span>
                  <span>Consola de Monitoreo LoRa</span>
                </button>
              </div>
            </div>
          </>
        )}
      </aside>

      {/* MAIN SHELL */}
      <div className="lg:pl-72 flex flex-col min-h-screen print-full">
        {/* TOP HEADER */}
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-4 lg:px-6 border-b border-outline-variant/20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded text-primary hover:bg-surface-container"
              aria-label="Abrir menú de navegación"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>

            {workspace === 'ops' ? (
              <div className="flex items-center gap-3 min-w-0">
                <ResilientImage
                  src={DESIGN_ASSETS.logoUrl}
                  alt="Logo Oficial CLIC SEGURO"
                  className="h-8 w-8 object-contain hidden sm:block"
                  fallbackType="logo"
                />
                <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant/20">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary-fixed-dim opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary-container"></span>
                  </span>
                  <span className="text-[12px] font-semibold text-on-surface whitespace-nowrap">
                    Red LoRa Gateway Central:{' '}
                    <span className="text-secondary font-bold">Conectado</span>
                  </span>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 bg-secondary-fixed text-on-secondary-fixed rounded hidden sm:inline tabular-nums">
                    915 MHz
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex flex-col min-w-0">
                  <h1 className="text-[14px] text-primary uppercase font-bold tracking-tight truncate">
                    CLIC SEGURO - MÓDULO CRM &amp; GESTIÓN DE CLIENTES
                  </h1>
                  <span className="text-[11px] text-on-surface-variant truncate hidden sm:block">
                    Plataforma Institucional Integrada a Red Mesh
                  </span>
                </div>
                <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-tertiary-fixed/25 rounded-full shrink-0">
                  <span className="material-symbols-outlined text-on-tertiary-fixed-variant text-[15px]">
                    sync
                  </span>
                  <span className="text-[11px] text-on-tertiary-fixed-variant font-bold uppercase whitespace-nowrap">
                    Sistema CRM Activo - Sincronizado
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Header Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {workspace === 'crm' ? (
              <button
                type="button"
                onClick={() => navigateToOps('dashboard-principal')}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold rounded border border-outline-variant/30 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  emergency_home
                </span>
                <span>Volver a Consola Operativa / Emergencias LoRa</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateToCrm('resumen-crm')}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold rounded border border-outline-variant/30 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">domain</span>
                <span>Ir a CRM Clientes</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setHighContrast((v) => !v);
                showToast(
                  'contrast',
                  !highContrast ? 'Modo Alto Contraste activado.' : 'Modo estándar restaurado.'
                );
              }}
              className={`p-1.5 px-2 rounded transition-colors flex items-center gap-1 cursor-pointer ${
                highContrast
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
              title="Selector de Alto Contraste"
            >
              <span className="material-symbols-outlined text-[20px]">contrast</span>
              <span className="text-[11px] font-bold hidden xl:inline whitespace-nowrap">
                Alto Contraste
              </span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-1.5 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
                title="Notificaciones de Emergencia"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                {unreadNotifs > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-error"></span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-primary text-on-primary flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-wider">
                      Notificaciones ({unreadNotifs} nuevas)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        setNotifOpen(false);
                      }}
                      className="text-[11px] text-secondary-fixed hover:underline"
                    >
                      Marcar leídas
                    </button>
                  </div>
                  <div className="divide-y divide-surface-container max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 text-left ${!n.read ? 'bg-secondary-fixed/15' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[12px] font-bold ${
                              n.type === 'critical'
                                ? 'text-error'
                                : n.type === 'warning'
                                ? 'text-amber-700'
                                : 'text-primary'
                            }`}
                          >
                            {n.title}
                          </span>
                          <span className="font-mono text-[10px] text-on-surface-variant shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-[12px] text-on-surface-variant mt-0.5">{n.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-outline-variant/30 hidden sm:block"></div>

            {/* Profile */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-[12px] text-on-surface font-bold leading-tight whitespace-nowrap">
                  {workspace === 'ops' ? 'Ing. Sofía Morales' : 'Lic. Roberto Sánchez'}
                </span>
                <span className="text-[11px] text-on-surface-variant leading-tight whitespace-nowrap">
                  {workspace === 'ops'
                    ? 'Operador de Guardia / Despacho 911'
                    : 'Administrador CRM & Soporte'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="p-1.5 px-2 rounded text-error hover:bg-error-container hover:text-on-error-container transition-colors flex items-center gap-1 cursor-pointer"
              title="Cerrar Sesión Seguro"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              <span className="text-[11px] font-bold hidden xl:inline">Salir</span>
            </button>
          </div>
        </header>

        {/* MAIN VIEWPORT */}
        <main className="flex-1 w-full pt-20 pb-8 px-4 lg:px-6">{children}</main>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg shadow-xl flex items-center gap-2.5 transition-all ${
            toast.tone === 'error'
              ? 'bg-error text-on-error'
              : 'bg-primary text-on-primary'
          }`}
          role="status"
        >
          <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">
            {toast.icon}
          </span>
          <span className="text-[13px] font-semibold">{toast.message}</span>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">logout</span>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-primary">Cerrar Turno Operativo</h3>
                <p className="text-[12px] text-on-surface-variant">
                  Verifique relevo de guardia antes de desconectar la consola.
                </p>
              </div>
            </div>
            <p className="text-[13px] text-on-surface">
              Actualmente hay <strong className="text-error">{activeAlertsCount} alertas activas</strong>{' '}
              monitoreadas en la red LoRa 915 MHz. ¿Desea registrar entrega de turno?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="px-4 py-2 rounded bg-surface-container text-on-surface text-[13px] font-semibold hover:bg-surface-container-high"
              >
                Continuar en Guardia
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  showToast('verified_user', 'Bitácora de turno guardada y sesión sellada.');
                }}
                className="px-4 py-2 rounded bg-error text-on-error text-[13px] font-semibold hover:opacity-90"
              >
                Confirmar Relevo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
