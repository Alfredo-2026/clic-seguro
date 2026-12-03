import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudCheck,
  Download,
  FileText,
  History,
  MapPin,
  Network,
  Package,
  PlusCircle,
  Radio,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Warehouse,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useErp } from '../context/ErpContext';
import { COST_DISTRIBUTION_DATA, MONTHLY_CHART_DATA } from '../data/seedData';
import type { FieldProject } from '../types/erp';
import { downloadCsv, formatMXN, formatNumber } from '../utils/formatters';

export const ResumenErpView: React.FC = () => {
  const {
    setActiveRoute,
    setPendingAction,
    inventory,
    purchaseOrders,
    salesOperations,
    maintenanceTickets,
    traceability,
    crmScmLinks,
    fieldProjects,
    lastSyncLabel,
    isSyncing,
    triggerSync,
    pushToast,
  } = useErp();

  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [hoveredCostIndex, setHoveredCostIndex] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<FieldProject | null>(null);

  const metrics = useMemo(() => {
    const baseSalesYtd = 3845600;
    const extraSales = salesOperations
      .filter((op) => op.id.startsWith('OP-2025-'))
      .reduce((acc, op) => acc + op.estimatedAmount, 0);
    const salesYtd = baseSalesYtd + extraSales;

    const basePurchases = 1420850;
    const extraPurchases = purchaseOrders
      .filter((po) => Number(po.id.replace('OC-', '')) > 6)
      .reduce((acc, po) => acc + po.totalWithTax, 0);
    const totalPurchases = basePurchases + extraPurchases;

    const inventoryValue =
      892400 +
      (inventory.reduce((acc, item) => acc + item.stock * item.unitCost, 0) - 169799);
    const totalUnits = inventory.reduce((acc, item) => acc + item.stock, 0) + 754;
    const lowStockCount = inventory.filter((item) => item.stock < item.minStock).length;
    const stockAvailability = Math.max(
      65,
      Math.min(99, 100 - lowStockCount * 3.83)
    ).toFixed(1);

    const pendingOCs = purchaseOrders.filter(
      (po) => po.status !== 'Recibida' && po.status !== 'Borrador'
    ).length;
    const inTransitOCs = purchaseOrders.filter((po) => po.status === 'En Tránsito').length;

    const openMaintenance = maintenanceTickets.filter((t) => t.status !== 'Concluido').length + 1;
    const correctiveCount = maintenanceTickets.filter(
      (t) => t.type === 'Correctivo' && t.status !== 'Concluido'
    ).length + 1;
    const preventiveCount = Math.max(1, openMaintenance - correctiveCount);

    return {
      organizations: 28,
      activeServices: 42 + salesOperations.filter((op) => op.id.startsWith('OP-2025-')).length,
      salesYtd,
      totalPurchases,
      ordersClosedCount: 48 + purchaseOrders.filter((p) => p.status === 'Recibida').length - 1,
      inventoryValue,
      totalUnits,
      lowStockCount,
      stockAvailability,
      pendingOCs,
      inTransitOCs,
      operatingCosts: 534200,
      openMaintenance,
      correctiveCount,
      preventiveCount,
      fieldProjectsCount: 14,
    };
  }, [inventory, purchaseOrders, salesOperations, maintenanceTickets]);

  const handleDownloadExecutiveReport = () => {
    downloadCsv(
      'Clic_Seguro_Reporte_Ejecutivo_2025.csv',
      ['Indicador', 'Valor', 'Unidad / Contexto'],
      [
        ['Organizaciones Afiliadas', metrics.organizations, 'Instituciones'],
        ['Servicios Activos', metrics.activeServices, 'Redes LoRaWAN en operación'],
        ['Ventas YTD', metrics.salesYtd, 'MXN'],
        ['Compras Realizadas', metrics.totalPurchases, 'MXN'],
        ['Valor Inventario', metrics.inventoryValue, 'MXN'],
        ['Disponibilidad Stock', `${metrics.stockAvailability}%`, `${metrics.lowStockCount} alertas bajas`],
        ['OCs Pendientes', metrics.pendingOCs, `${metrics.inTransitOCs} en tránsito`],
        ['Costos Operativos', metrics.operatingCosts, 'MXN'],
        ['Mantenimientos Activos', metrics.openMaintenance, 'Tickets asignados'],
        ['Proyectos de Campo', metrics.fieldProjectsCount, '100% Validado'],
      ]
    );
    pushToast(
      'Reporte Ejecutivo descargado',
      'Se exportó Clic_Seguro_Reporte_Ejecutivo_2025.csv con métricas consolidadas.'
    );
  };

  // Donut segments math (circumference for r=38 is 2 * PI * 38 ≈ 238.76)
  const circumference = 238.76;
  let runningOffset = 0;
  const donutSegments = COST_DISTRIBUTION_DATA.map((item) => {
    const length = (item.percent / 100) * circumference;
    const segment = {
      ...item,
      dashArray: `${length.toFixed(1)} ${circumference.toFixed(1)}`,
      dashOffset: -runningOffset,
    };
    runningOffset += length;
    return segment;
  });

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Sub-Header & Live Mission Brief */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
        <div className="flex flex-col gap-1 min-w-0 z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-semibold uppercase tracking-wider">
              Centro de Operaciones LoRa
            </span>
            <span className="font-mono text-[12px] text-outline">
              · Gateway ID: GW-LATAM-09
            </span>
          </div>
          <h1 className="text-[26px] sm:text-[30px] font-bold text-on-surface tracking-tight leading-tight">
            Sistema de Integración Administrativa Clic Seguro
          </h1>
          <p className="text-[14px] text-on-surface-variant flex items-center gap-1.5 mt-0.5">
            <ShieldCheck className="w-4 h-4 text-tertiary shrink-0" />
            <span>
              Entorno conceptual con datos simulados (MXN) para toma de decisiones tácticas,
              logística y planeación presupuestal.
            </span>
          </p>
        </div>

        {/* Quick Telemetry Chip */}
        <div className="flex items-center gap-4 shrink-0 z-10">
          <div className="flex flex-col items-end border-r border-surface-container-high pr-4">
            <span className="text-[11px] font-semibold text-outline uppercase tracking-wider">
              Tasa de Entrega LoRa
            </span>
            <span className="text-[22px] font-bold text-tertiary tabular-nums font-mono">
              99.82%
            </span>
          </div>
          <button
            onClick={() => setActiveRoute('monitoreo-lora')}
            className="flex items-center gap-2.5 bg-surface-container-low hover:bg-surface-container px-4 py-2 rounded-lg transition-colors text-left"
          >
            <div className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-tertiary" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-on-surface font-semibold">Mesh Activo</span>
              <span className="font-mono text-[11px] text-outline">Latencia: 42ms</span>
            </div>
          </button>
        </div>
      </div>

      {/* Operational Quick Actions Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <button
          onClick={() => {
            setPendingAction('open-purchase-modal');
            setActiveRoute('compras-y-adquisiciones');
          }}
          className="group flex items-center justify-between p-2.5 bg-surface-container-lowest hover:bg-primary text-on-surface hover:text-on-primary rounded-lg shadow-sm transition-all duration-200 text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-primary/10 group-hover:bg-on-primary/15 flex items-center justify-center text-primary group-hover:text-on-primary shrink-0">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-semibold truncate">+ Registrar Compra</span>
          </div>
          <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          onClick={() => setActiveRoute('inventario-y-almacenes')}
          className="group flex items-center justify-between p-2.5 bg-surface-container-lowest hover:bg-primary-container text-on-surface hover:text-on-primary-container rounded-lg shadow-sm transition-all duration-200 text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <Warehouse className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-semibold truncate">Consultar Inventario</span>
          </div>
          <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-primary-container shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          onClick={() => {
            setPendingAction('open-sales-drawer');
            setActiveRoute('ventas-y-servicios');
          }}
          className="group flex items-center justify-between p-2.5 bg-surface-container-lowest hover:bg-tertiary text-on-surface hover:text-on-tertiary rounded-lg shadow-sm transition-all duration-200 text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-tertiary/10 group-hover:bg-on-tertiary/15 flex items-center justify-center text-tertiary group-hover:text-on-tertiary shrink-0">
              <PlusCircle className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-semibold truncate">+ Registrar Servicio</span>
          </div>
          <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-tertiary shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          onClick={handleDownloadExecutiveReport}
          className="group flex items-center justify-between p-2.5 bg-surface-container-lowest hover:bg-surface-container-high text-on-surface rounded-lg shadow-sm transition-all duration-200 text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center text-secondary shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-semibold truncate">Reporte Ejecutivo</span>
          </div>
          <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-surface shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          onClick={() => setActiveRoute('integracion-crm-y-scm')}
          className="group flex items-center justify-between p-2.5 bg-surface-container-lowest hover:bg-surface-container-high text-on-surface rounded-lg shadow-sm transition-all duration-200 col-span-2 sm:col-span-1 text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant shrink-0">
              <Network className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-semibold truncate">Estado CRM / SCM</span>
          </div>
          <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-surface shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* 10 Key Metric & KPI Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. Organizaciones */}
        <button
          onClick={() => setActiveRoute('integracion-crm-y-scm')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Organizaciones
            </span>
            <div className="w-7 h-7 rounded bg-surface-container flex items-center justify-center text-secondary">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-on-surface tabular-nums">
              {metrics.organizations}
            </div>
            <div className="text-[12px] text-on-surface-variant">Instituciones afiliadas</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-semibold">
              +3
            </span>
            <span className="text-[12px] text-outline">este trimestre</span>
          </div>
        </button>

        {/* 2. Servicios Activos */}
        <button
          onClick={() => setActiveRoute('ventas-y-servicios')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Servicios Activos
            </span>
            <div className="w-7 h-7 rounded bg-tertiary/10 flex items-center justify-center text-tertiary">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-on-surface tabular-nums">
              {metrics.activeServices}
            </div>
            <div className="text-[12px] text-on-surface-variant">Redes en operación</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-primary/10 text-primary font-semibold">
              18 ANP
            </span>
            <span className="text-[12px] text-outline">en reservas ecológicas</span>
          </div>
        </button>

        {/* 3. Ventas YTD */}
        <button
          onClick={() => setActiveRoute('ventas-y-servicios')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Ventas YTD
            </span>
            <div className="w-7 h-7 rounded bg-tertiary/10 flex items-center justify-center text-tertiary">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[24px] xl:text-[26px] leading-8 font-bold text-tertiary tracking-tight truncate tabular-nums">
              {formatMXN(metrics.salesYtd)}
            </div>
            <div className="text-[12px] text-on-surface-variant">Moneda nacional (MXN)</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-semibold tabular-nums">
              +14.2%
            </span>
            <span className="text-[12px] text-outline">vs presupuesto</span>
          </div>
        </button>

        {/* 4. Compras Realizadas */}
        <button
          onClick={() => setActiveRoute('compras-y-adquisiciones')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Compras Realizadas
            </span>
            <div className="w-7 h-7 rounded bg-surface-container flex items-center justify-center text-primary">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[24px] xl:text-[26px] leading-8 font-bold text-on-surface tracking-tight truncate tabular-nums">
              {formatMXN(metrics.totalPurchases)}
            </div>
            <div className="text-[12px] text-on-surface-variant tabular-nums">
              {metrics.ordersClosedCount} órdenes cerradas
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-secondary-container text-on-secondary-container font-semibold">
              100% SCM
            </span>
            <span className="text-[12px] text-outline">conciliado</span>
          </div>
        </button>

        {/* 5. Valor Inventario */}
        <button
          onClick={() => setActiveRoute('inventario-y-almacenes')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Valor Inventario
            </span>
            <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center text-primary">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[24px] xl:text-[26px] leading-8 font-bold text-primary tracking-tight truncate tabular-nums">
              {formatMXN(metrics.inventoryValue)}
            </div>
            <div className="text-[12px] text-on-surface-variant tabular-nums">
              {formatNumber(metrics.totalUnits)} componentes físicos
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-surface-container text-on-surface-variant font-semibold">
              Almacén Central
            </span>
          </div>
        </button>

        {/* 6. Disponibilidad Stock */}
        <button
          onClick={() => setActiveRoute('inventario-y-almacenes')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Disponibilidad Stock
            </span>
            <div className="w-7 h-7 rounded bg-tertiary/10 flex items-center justify-center text-tertiary">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-on-surface tabular-nums">
              {metrics.stockAvailability}%
            </div>
            <div className="text-[12px] text-on-surface-variant">Tasa de surtido en línea</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-error-container text-error font-semibold tabular-nums">
              {metrics.lowStockCount} ítems
            </span>
            <span className="text-[12px] text-outline">alerta stock bajo</span>
          </div>
        </button>

        {/* 7. OCs Pendientes */}
        <button
          onClick={() => setActiveRoute('compras-y-adquisiciones')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              OCs Pendientes
            </span>
            <div className="w-7 h-7 rounded bg-surface-container-high flex items-center justify-center text-on-surface-variant">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-on-surface tabular-nums">
              {metrics.pendingOCs}
            </div>
            <div className="text-[12px] text-on-surface-variant">
              En revisión de aduana/tránsito
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-secondary-fixed text-on-secondary-fixed-variant font-semibold tabular-nums">
              {metrics.inTransitOCs} en tránsito
            </span>
          </div>
        </button>

        {/* 8. Costos Operativos */}
        <button
          onClick={() => setActiveRoute('costos-y-presupuestos')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Costos Operativos
            </span>
            <div className="w-7 h-7 rounded bg-surface-container flex items-center justify-center text-secondary">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[26px] leading-8 font-bold text-on-surface tracking-tight truncate tabular-nums">
              {formatMXN(metrics.operatingCosts)}
            </div>
            <div className="text-[12px] text-on-surface-variant">Despliegue & logística</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[12px] text-outline tabular-nums">
              Margen neto: 61.4%
            </span>
          </div>
        </button>

        {/* 9. Mantenimientos */}
        <button
          onClick={() => setActiveRoute('mantenimiento')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Mantenimientos
            </span>
            <div className="w-7 h-7 rounded bg-error/10 flex items-center justify-center text-error">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-error tabular-nums">
              {metrics.openMaintenance}
            </div>
            <div className="text-[12px] text-on-surface-variant">Tickets asignados a brigada</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-error-container text-error font-semibold tabular-nums">
              {metrics.correctiveCount} Correctivos
            </span>
            <span className="text-[12px] text-outline tabular-nums">
              {metrics.preventiveCount} Prev.
            </span>
          </div>
        </button>

        {/* 10. Proyectos de Campo */}
        <button
          onClick={() => setActiveRoute('instalaciones-y-proyectos')}
          className="p-4 bg-surface-container-lowest rounded-lg shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Proyectos de Campo
            </span>
            <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center text-primary">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-[28px] leading-8 font-bold text-on-surface tabular-nums">
              {metrics.fieldProjectsCount}
            </div>
            <div className="text-[12px] text-on-surface-variant">Instalaciones concluidas</div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-semibold">
              100% Validado
            </span>
          </div>
        </button>
      </div>

      {/* Operational Visuals & Telemetry Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Ventas vs Compras (Dual Bar) - 6 cols */}
        <div className="lg:col-span-6 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex flex-col">
              <h2 className="text-[16px] font-bold text-on-surface">
                Evolución: Ventas vs Compras (Últimos 6 meses)
              </h2>
              <span className="text-[12px] text-on-surface-variant">
                Comparativo mensual de facturación de servicios e insumos hardware (k MXN)
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                <span className="text-[11px] font-semibold text-on-surface-variant">Ventas</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-primary-container" />
                <span className="text-[11px] font-semibold text-on-surface-variant">Compras</span>
              </div>
            </div>
          </div>

          <div className="w-full h-56 relative flex items-end">
            <svg
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 540 200"
            >
              <line stroke="#eceef0" strokeDasharray="3,3" strokeWidth="1" x1="0" x2="540" y1="20" y2="20" />
              <line stroke="#eceef0" strokeDasharray="3,3" strokeWidth="1" x1="0" x2="540" y1="70" y2="70" />
              <line stroke="#eceef0" strokeDasharray="3,3" strokeWidth="1" x1="0" x2="540" y1="120" y2="120" />
              <line stroke="#e0e3e5" strokeWidth="1" x1="0" x2="540" y1="170" y2="170" />

              {MONTHLY_CHART_DATA.map((d, idx) => {
                const xBase = 35 + idx * 85;
                const salesH = Math.round((d.ventasK / 750) * 150);
                const purchH = Math.round((d.comprasK / 750) * 150);
                const isHovered = hoveredMonth === d.month;
                return (
                  <g
                    key={d.month}
                    onMouseEnter={() => setHoveredMonth(d.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="cursor-pointer transition-opacity duration-200"
                    style={{ opacity: hoveredMonth && !isHovered ? 0.55 : 1 }}
                  >
                    <rect
                      fill="#006841"
                      height={salesH}
                      rx="3"
                      width="22"
                      x={xBase}
                      y={170 - salesH}
                    />
                    <rect
                      fill="#247ba0"
                      height={purchH}
                      rx="3"
                      width="22"
                      x={xBase + 26}
                      y={170 - purchH}
                    />
                    <text
                      className={
                        d.highlight
                          ? 'fill-[#191c1e] text-[11px] font-bold'
                          : 'fill-[#3f484e] text-[11px] font-medium'
                      }
                      textAnchor="middle"
                      x={xBase + 24}
                      y="190"
                    >
                      {d.month}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredMonth && (
              <div className="absolute top-1 right-1 bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded-lg text-[11px] font-mono shadow-md pointer-events-none">
                {(() => {
                  const m = MONTHLY_CHART_DATA.find((item) => item.month === hoveredMonth);
                  if (!m) return null;
                  return `${m.month}: Ventas $${m.ventasK}k · Compras $${m.comprasK}k MXN`;
                })()}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-surface-container flex items-center justify-between text-outline text-[11px] font-semibold tabular-nums">
            <span>Promedio Ventas Mensual: $640.9k MXN</span>
            <span className="text-tertiary">Ratio Ingreso/Gasto: 2.71x</span>
          </div>
        </div>

        {/* Chart 2: Donut Chart - Distribución de Costos - 3 cols */}
        <div className="lg:col-span-3 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex flex-col">
            <h2 className="text-[16px] font-bold text-on-surface">Distribución de Costos</h2>
            <span className="text-[12px] text-on-surface-variant">Partidas del ejercicio 2025</span>
          </div>

          <div className="flex items-center justify-center my-3 relative">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" fill="none" r="38" stroke="#f2f4f6" strokeWidth="12" />
              {donutSegments.map((seg, idx) => (
                <circle
                  key={seg.label}
                  cx="50"
                  cy="50"
                  fill="none"
                  r="38"
                  stroke={seg.color}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeWidth={hoveredCostIndex === idx ? 14 : 12}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredCostIndex(idx)}
                  onMouseLeave={() => setHoveredCostIndex(null)}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-semibold text-outline uppercase tracking-wider">
                {hoveredCostIndex !== null ? `${COST_DISTRIBUTION_DATA[hoveredCostIndex].percent}%` : 'Total'}
              </span>
              <span className="text-[18px] font-bold text-on-surface leading-tight tabular-nums font-mono">
                {hoveredCostIndex !== null
                  ? `$${COST_DISTRIBUTION_DATA[hoveredCostIndex].amountK}k`
                  : '$534.2k'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-on-surface-variant text-[11px] font-medium">
            {COST_DISTRIBUTION_DATA.map((item, idx) => (
              <div
                key={item.label}
                onMouseEnter={() => setHoveredCostIndex(idx)}
                onMouseLeave={() => setHoveredCostIndex(null)}
                className={`flex items-center justify-between px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                  hoveredCostIndex === idx ? 'bg-surface-container-low text-on-surface' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                <span className="font-semibold text-on-surface tabular-nums font-mono ml-2">
                  {item.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 3: Estado de Nodos & Redes - 3 cols */}
        <div className="lg:col-span-3 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-on-surface">Estado de Nodos & Redes</h2>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              Telemetría de enlace en 42 servicios
            </p>
            <div className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-tertiary" />
                    Activo Normal
                  </span>
                  <span className="font-mono text-[12px] text-tertiary font-bold tabular-nums">
                    82% (34 redes)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div className="h-full bg-tertiary rounded-full" style={{ width: '82%' }} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-secondary" />
                    En Mantenimiento
                  </span>
                  <span className="font-mono text-[12px] text-secondary font-bold tabular-nums">
                    11% (5 redes)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div className="h-full bg-secondary rounded-full" style={{ width: '11%' }} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary-container" />
                    En Despliegue Inicial
                  </span>
                  <span className="font-mono text-[12px] text-primary-container font-bold tabular-nums">
                    7% (3 redes)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: '7%' }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveRoute('monitoreo-lora')}
            className="mt-4 p-3 bg-surface-container-low hover:bg-surface-container rounded-lg border border-primary/15 flex items-center gap-2.5 text-left transition-colors"
          >
            <Radio className="w-5 h-5 text-primary shrink-0" />
            <div className="flex flex-col">
              <span className="text-[12px] font-semibold text-on-surface">
                5 Gateways LoRaWAN
              </span>
              <span className="text-[11px] text-on-surface-variant">100% redundancia activa</span>
            </div>
          </button>
        </div>
      </div>

      {/* Operational Field Context & Traceability */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Actividad Administrativa Reciente - 7 cols */}
        <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              <h2 className="text-[16px] font-bold text-on-surface">
                Actividad Administrativa Reciente
              </h2>
            </div>
            <button
              onClick={() => setActiveRoute('trazabilidad')}
              className="text-[13px] font-semibold text-primary hover:text-primary-container transition-colors flex items-center gap-1"
            >
              <span>Ver registro completo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative pl-6 flex flex-col gap-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
            {traceability.slice(0, 4).map((evt) => {
              const dotColor =
                evt.accent === 'tertiary'
                  ? 'bg-tertiary text-tertiary'
                  : evt.accent === 'secondary'
                    ? 'bg-secondary text-secondary'
                    : evt.accent === 'primary-container'
                      ? 'bg-primary-container text-primary-container'
                      : 'bg-primary text-primary';
              return (
                <div key={evt.id} className="relative flex flex-col gap-1">
                  <span
                    className={`absolute -left-[25px] top-1 w-3.5 h-3.5 rounded-full ring-4 ring-surface-container-lowest ${dotColor.split(' ')[0]}`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold tracking-wide uppercase ${dotColor.split(' ')[1]}`}
                    >
                      {evt.title} · {evt.referenceId}
                    </span>
                    <span className="font-mono text-[11px] text-outline shrink-0">
                      {evt.timestamp}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-on-surface leading-relaxed">
                    {evt.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[11px] bg-surface-container text-on-surface-variant font-medium">
                      {evt.badgeText}
                    </span>
                    <span className="font-mono text-[11px] text-tertiary font-semibold">
                      {evt.metaText}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Estado de Enlace CRM & SCM - 5 cols */}
        <div className="lg:col-span-5 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-primary" />
                <h2 className="text-[16px] font-bold text-on-surface">
                  Estado de Enlace CRM & SCM
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-bold">
                Sincronizado
              </span>
            </div>
            <p className="text-[12px] text-on-surface-variant mb-4">
              Integración bidireccional entre la cartera de clientes, contratos y cadena de
              abastecimiento industrial.
            </p>

            <div className="flex flex-col gap-2">
              {crmScmLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() =>
                    setActiveRoute(
                      link.system === 'CRM' ? 'ventas-y-servicios' : 'compras-y-adquisiciones'
                    )
                  }
                  className="p-2.5 bg-surface-container-low rounded-lg flex flex-col gap-1 hover:bg-surface-container transition-colors text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                          link.system === 'CRM'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {link.system}
                      </span>
                      <span className="text-[13px] font-semibold text-on-surface truncate">
                        {link.entityName}
                      </span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-tertiary shrink-0" />
                  </div>
                  <div className="flex items-center justify-between text-on-surface-variant text-[12px]">
                    <span className="truncate">{link.stageOrDetail}</span>
                    <span className="font-mono font-semibold text-on-surface tabular-nums shrink-0 ml-2">
                      {link.metricValue}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-lg bg-surface-container flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudCheck className="w-4 h-4 text-tertiary shrink-0" />
              <span className="text-[12px] text-on-surface-variant">
                Último pulso API: {lastSyncLabel}
              </span>
            </div>
            <button
              onClick={triggerSync}
              disabled={isSyncing}
              className="px-2.5 py-1 rounded bg-surface-container-lowest hover:bg-primary hover:text-on-primary text-on-surface text-[11px] font-semibold transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Sincronizando...' : 'Forzar Sync'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Operational Field Installation Highlights */}
      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="text-[16px] font-bold text-on-surface">
              Proyectos e Instalaciones Emblemáticas en Campo
            </h2>
            <span className="text-[12px] text-on-surface-variant">
              Despliegues críticos de botones de pánico y telemetría LoRaWAN en ecosistemas remotos
            </span>
          </div>
          <button
            onClick={() => setActiveRoute('instalaciones-y-proyectos')}
            className="text-[13px] text-primary hover:text-primary-container font-semibold transition-colors self-start sm:self-auto"
          >
            Ver 14 Proyectos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fieldProjects.map((project) => {
            const badgeStyle =
              project.status === 'En Línea'
                ? 'bg-tertiary text-on-tertiary'
                : project.status === 'Gateway Maestro'
                  ? 'bg-primary text-on-primary'
                  : 'bg-secondary-fixed text-on-secondary-fixed-variant';
            return (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className="group relative rounded-lg overflow-hidden bg-surface-container flex flex-col cursor-pointer border border-surface-container-high hover:shadow-md transition-shadow"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <ImageWithFallback
                    src={project.imageUrl}
                    alt={project.name}
                    fallbackLabel={project.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-inverse-surface/20 to-transparent" />
                  <span
                    className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${badgeStyle}`}
                  >
                    {project.badgeText}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 text-on-primary">
                    <h3 className="text-[15px] font-bold leading-tight">{project.name}</h3>
                    <span className="text-[12px] opacity-90">{project.statusDetail}</span>
                  </div>
                </div>
                <div className="p-3 flex items-center justify-between bg-surface-container-lowest">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-outline">{project.batteryOrTrafficLabel}</span>
                    <span className="font-mono text-[12px] font-semibold text-on-surface tabular-nums">
                      {project.lastMaintenance}
                    </span>
                  </div>
                  <span className="px-2 py-1 rounded bg-surface-container text-[11px] text-on-surface-variant font-semibold">
                    {project.batteryOrTrafficValue}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Field Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-xl rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 w-full">
              <ImageWithFallback
                src={selectedProject.imageUrl}
                alt={selectedProject.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-transparent to-transparent" />
              <button
                onClick={() => setSelectedProject(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface-container-lowest/90 flex items-center justify-center text-on-surface hover:bg-surface-container-lowest"
                aria-label="Cerrar detalle"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-on-primary">
                <div className="font-mono text-[11px] opacity-80">{selectedProject.id}</div>
                <h3 className="text-[20px] font-bold">{selectedProject.name}</h3>
                <p className="text-[12px] opacity-90">{selectedProject.location}</p>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase font-semibold">Nodos</div>
                  <div className="font-mono text-[16px] font-bold text-on-surface tabular-nums">
                    {selectedProject.nodesCount} uds
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase font-semibold">SNR Enlace</div>
                  <div className="font-mono text-[16px] font-bold text-tertiary tabular-nums">
                    {selectedProject.snrDb}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase font-semibold">RSSI</div>
                  <div className="font-mono text-[16px] font-bold text-primary tabular-nums">
                    {selectedProject.rssiDbm}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase font-semibold">Uptime</div>
                  <div className="font-mono text-[16px] font-bold text-on-surface tabular-nums">
                    {selectedProject.uptimePercent}%
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between text-[13px]">
                <span className="text-on-surface-variant">Entidad Operadora (CRM):</span>
                <span className="font-semibold text-on-surface">{selectedProject.clientOrg}</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    setSelectedProject(null);
                    setActiveRoute('instalaciones-y-proyectos');
                  }}
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold flex items-center gap-1.5"
                >
                  <Activity className="w-4 h-4" />
                  <span>Ir a Proyectos de Campo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
