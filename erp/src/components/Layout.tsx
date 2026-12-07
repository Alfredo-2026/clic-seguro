import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  HardHat,
  Network,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { ASSETS } from '../data/seedData';
import type { NavRoute } from '../types/erp';
import { ImageWithFallback } from './ImageWithFallback';

interface NavItem {
  path: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { path: 'resumen-erp', label: 'Resumen ERP', icon: LayoutDashboard },
  { path: 'ventas-y-servicios', label: 'Ventas y Servicios', icon: Store },
  { path: 'compras-y-adquisiciones', label: 'Compras y Adquisiciones', icon: ShoppingCart },
  { path: 'inventario-y-almacenes', label: 'Inventario y Almacenes', icon: Package },
  { path: 'gestion-de-proveedores', label: 'Gestión de Proveedores', icon: Users },
  { path: 'costos-y-presupuestos', label: 'Costos y Presupuestos', icon: Calculator },
  { path: 'instalaciones-y-proyectos', label: 'Instalaciones y Proyectos', icon: HardHat },
  { path: 'mantenimiento', label: 'Mantenimiento', icon: Wrench },
  { path: 'trazabilidad', label: 'Trazabilidad', icon: Activity },
  { path: 'integracion-crm-y-scm', label: 'Integración CRM & SCM', icon: Network },
  { path: 'reportes-empresariales', label: 'Reportes Empresariales', icon: BarChart3 },
  { path: 'configuracion-y-administracion', label: 'Configuración', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeRoute,
    setActiveRoute,
    fiscalPeriod,
    setFiscalPeriod,
    setPendingAction,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    salesOperations,
    purchaseOrders,
    inventory,
    fieldProjects,
    toasts,
    dismissToast,
  } = useErp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; title: string; subtitle: string; route: NavRoute; tag: string }[] = [];

    salesOperations.forEach((op) => {
      if (
        op.id.toLowerCase().includes(q) ||
        op.organization.toLowerCase().includes(q) ||
        op.crmOrgId.toLowerCase().includes(q)
      ) {
        results.push({
          id: op.id,
          title: `${op.id} · ${op.organization}`,
          subtitle: `${op.serviceType} (${op.nodesCount} nodos)`,
          route: 'ventas-y-servicios',
          tag: 'Venta',
        });
      }
    });

    purchaseOrders.forEach((po) => {
      if (
        po.id.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.componentSummary.toLowerCase().includes(q)
      ) {
        results.push({
          id: po.id,
          title: `${po.id} · ${po.componentSummary}`,
          subtitle: po.supplierName,
          route: 'compras-y-adquisiciones',
          tag: 'Compra',
        });
      }
    });

    inventory.forEach((inv) => {
      if (
        inv.sku.toLowerCase().includes(q) ||
        inv.name.toLowerCase().includes(q) ||
        inv.location.toLowerCase().includes(q)
      ) {
        results.push({
          id: inv.sku,
          title: `${inv.sku} · ${inv.name}`,
          subtitle: `${inv.stock} ${inv.unit} · ${inv.location}`,
          route: 'inventario-y-almacenes',
          tag: 'Stock',
        });
      }
    });

    fieldProjects.forEach((prj) => {
      if (prj.name.toLowerCase().includes(q) || prj.location.toLowerCase().includes(q)) {
        results.push({
          id: prj.id,
          title: prj.name,
          subtitle: prj.statusDetail,
          route: 'instalaciones-y-proyectos',
          tag: 'Proyecto',
        });
      }
    });

    return results.slice(0, 7);
  }, [searchQuery, salesOperations, purchaseOrders, inventory, fieldProjects]);

  const handleNavigate = (route: NavRoute) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
    setSearchQuery('');
    setSearchFocused(false);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Fixed Left Sidebar (288px / w-72) */}
      <aside
        className={`fixed left-0 top-0 h-screen w-72 bg-surface-container-low flex flex-col z-50 shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 flex flex-col gap-2 bg-surface-container-low">
          <div className="flex items-center justify-between">
            <button
              onClick={() => handleNavigate('resumen-erp')}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-xs shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[16px] font-bold leading-tight text-on-surface tracking-tight">
                  Clic Seguro
                </span>
                <span className="font-mono text-[11px] font-semibold text-primary tracking-wider uppercase">
                  ERP Suite
                </span>
              </div>
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded hover:bg-surface-container-high text-on-surface-variant"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-1 px-2.5 py-1.5 bg-surface-container-highest rounded text-on-surface-variant text-[11px] font-semibold tracking-wide flex items-center justify-between">
            <span className="truncate font-mono">MODO DEMO · ERP v2.4</span>
            <span className="w-2 h-2 rounded-full bg-tertiary shrink-0" title="Entorno Demo Activo" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin px-2.5 py-1.5 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-colors text-[13.5px] whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold shadow-xs'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-medium'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar Footer */}
        <div className="p-2.5 bg-surface-container flex flex-col gap-1.5">
          <button
            onClick={() => handleNavigate('monitoreo-lora')}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded font-medium text-[13px] transition-colors ${
              activeRoute === 'monitoreo-lora'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Monitoreo LoRa</span>
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => handleNavigate('integracion-crm-y-scm')}
              className="px-2 py-1.5 rounded bg-surface-container-highest hover:bg-surface-container-high text-center text-[11px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Módulo CRM
            </button>
            <button
              onClick={() => handleNavigate('compras-y-adquisiciones')}
              className="px-2 py-1.5 rounded bg-surface-container-highest hover:bg-surface-container-high text-center text-[11px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Módulo SCM
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-72 flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Fixed Header */}
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface-container-lowest/95 backdrop-blur-md z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)] px-4 lg:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile menu + LoRa Sync + Search */}
          <div className="flex items-center gap-3 flex-1 max-w-2xl min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded hover:bg-surface-container text-on-surface"
              aria-label="Abrir navegación"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleNavigate('monitoreo-lora')}
              className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary-container/10 border border-tertiary/20 text-tertiary shrink-0 hover:bg-tertiary-container/15 transition-colors whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              <span className="text-[11px] font-semibold">LoRa Sync: En línea (5 redes)</span>
            </button>

            {/* Global Search */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Buscar clientes, órdenes, componentes, nodos..."
                className="w-full h-9 pl-9 pr-8 rounded bg-surface-container-low text-on-surface text-[13px] placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Search Dropdown */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-11 bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-[13px] text-on-surface-variant text-center">
                      No se encontraron registros para "{searchQuery}"
                    </div>
                  ) : (
                    <div className="divide-y divide-surface-container">
                      {searchResults.map((res) => (
                        <button
                          key={`${res.tag}-${res.id}`}
                          onMouseDown={() => handleNavigate(res.route)}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-surface-container-low transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-on-surface truncate">
                              {res.title}
                            </div>
                            <div className="text-[11px] text-on-surface-variant truncate">
                              {res.subtitle}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary shrink-0">
                            {res.tag}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: + Nuevo, Period, Notifications, User Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* + Nuevo Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setNewMenuOpen((v) => !v);
                  setPeriodMenuOpen(false);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 h-8 px-3 rounded bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo</span>
              </button>
              {newMenuOpen && (
                <div className="absolute right-0 top-10 w-60 bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high p-1.5 z-50">
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setPendingAction('open-sales-drawer');
                      setActiveRoute('ventas-y-servicios');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] hover:bg-surface-container-low text-on-surface"
                  >
                    <Store className="w-4 h-4 text-tertiary" />
                    <span>Operación de Servicio (CRM)</span>
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setPendingAction('open-purchase-modal');
                      setActiveRoute('compras-y-adquisiciones');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] hover:bg-surface-container-low text-on-surface"
                  >
                    <ShoppingCart className="w-4 h-4 text-primary" />
                    <span>Orden de Compra (SCM)</span>
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setPendingAction('open-stock-entry');
                      setActiveRoute('inventario-y-almacenes');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] hover:bg-surface-container-low text-on-surface"
                  >
                    <Package className="w-4 h-4 text-secondary" />
                    <span>Movimiento de Almacén</span>
                  </button>
                </div>
              )}
            </div>

            {/* Fiscal Period Selector */}
            <div className="relative hidden md:block">
              <button
                onClick={() => {
                  setPeriodMenuOpen((v) => !v);
                  setNewMenuOpen(false);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface text-[11px] font-semibold whitespace-nowrap transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{fiscalPeriod}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {periodMenuOpen && (
                <div className="absolute right-0 top-10 w-52 bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high p-1.5 z-50">
                  {['Ejercicio 2025 (Demo)', 'Q1 2025 (Ene-Mar)', 'Histórico 2024'].map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setFiscalPeriod(p);
                        setPeriodMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-lg text-left text-[12px] flex items-center justify-between ${
                        fiscalPeriod === p
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'hover:bg-surface-container-low text-on-surface'
                      }`}
                    >
                      <span>{p}</span>
                      {fiscalPeriod === p && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setNewMenuOpen(false);
                  setPeriodMenuOpen(false);
                  setProfileMenuOpen(false);
                }}
                className="relative p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                aria-label="Notificaciones del sistema"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-error text-on-error text-[10px] flex items-center justify-center font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-10 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container-high overflow-hidden z-50">
                  <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between">
                    <span className="text-[13px] font-bold text-on-surface">
                      Alertas Operativas ({unreadCount})
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      Marcar leídas
                    </button>
                  </div>
                  <div className="divide-y divide-surface-container max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotificationsOpen(false);
                          handleNavigate(n.targetRoute);
                        }}
                        className={`w-full p-3 text-left hover:bg-surface-container-low transition-colors flex flex-col gap-1 ${
                          n.read ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[12px] font-bold ${
                              n.severity === 'error'
                                ? 'text-error'
                                : n.severity === 'warning'
                                  ? 'text-secondary'
                                  : 'text-primary'
                            }`}
                          >
                            {n.title}
                          </span>
                          <span className="text-[10px] font-mono text-outline shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-[12px] text-on-surface-variant leading-snug">
                          {n.message}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNewMenuOpen(false);
                  setPeriodMenuOpen(false);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-1 py-1 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                <ImageWithFallback
                  src={ASSETS.avatarDirector}
                  alt="Ing. Alejandro Morales"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                  fallbackLabel="AM"
                />
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-[13px] font-semibold text-on-surface leading-tight whitespace-nowrap">
                    Ing. Alejandro Morales
                  </span>
                  <span className="text-[11px] text-on-surface-variant leading-tight whitespace-nowrap">
                    Director Operaciones & ERP
                  </span>
                </div>
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 top-12 w-56 bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-surface-container mb-1">
                    <div className="text-[12px] font-bold text-on-surface">
                      Ing. Alejandro Morales
                    </div>
                    <div className="text-[11px] font-mono text-outline">
                      a.morales@clicseguro.mx
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleNavigate('configuracion-y-administracion');
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-[12px] hover:bg-surface-container-low text-on-surface flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-on-surface-variant" />
                    <span>Configuración del Sistema</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleNavigate('reportes-empresariales');
                    }}
                    className="w-full px-3 py-2 rounded-lg text-left text-[12px] hover:bg-surface-container-low text-on-surface flex items-center gap-2"
                  >
                    <BarChart3 className="w-4 h-4 text-on-surface-variant" />
                    <span>Reportes Ejecutivos</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full pt-20 pb-8 px-4 lg:px-6 bg-background">{children}</main>
      </div>

      {/* Toast Notifications Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high p-3.5 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    toast.variant === 'error'
                      ? 'bg-error'
                      : toast.variant === 'warning'
                        ? 'bg-secondary'
                        : toast.variant === 'info'
                          ? 'bg-primary'
                          : 'bg-tertiary'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-on-surface">{toast.title}</div>
                  {toast.description && (
                    <div className="text-[12px] text-on-surface-variant mt-0.5">
                      {toast.description}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-outline hover:text-on-surface shrink-0"
                aria-label="Cerrar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
