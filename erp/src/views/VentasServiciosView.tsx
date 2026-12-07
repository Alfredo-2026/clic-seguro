import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  Info,
  Network,
  Package,
  Pencil,
  PlusCircle,
  Radio,
  Router,
  Save,
  Search,
  ShieldCheck,
  TrendingUp,
  Truck,
  UserCheck,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { CRM_ORGANIZATIONS_AUTOCOMPLETE } from '../data/seedData';
import type { SalesOperation, SalesStatus, ServiceType } from '../types/erp';
import { downloadCsv, formatMXN } from '../utils/formatters';

const STATUS_TABS: ('Todos' | SalesStatus)[] = [
  'Todos',
  'Prospecto',
  'Cotización',
  'Pendiente Aprobación',
  'Aprobado',
  'En Proceso',
  'Finalizado',
  'Cancelado',
];

const SERVICE_OPTIONS: { key: SalesOperation['serviceCategoryKey']; label: ServiceType }[] = [
  { key: 'red', label: 'Implementación de red de nodos' },
  { key: 'botones', label: 'Instalación de botones de emergencia' },
  { key: 'cobertura', label: 'Ampliación de cobertura LoRa' },
  { key: 'mantenimiento', label: 'Mantenimiento preventivo anual' },
  { key: 'soporte', label: 'Soporte y monitoreo continuo' },
];

export const VentasServiciosView: React.FC = () => {
  const {
    salesOperations,
    addSalesOperation,
    updateSalesOperation,
    updateSalesStatus,
    pendingAction,
    setPendingAction,
    setActiveRoute,
    addPurchaseOrder,
    pushToast,
  } = useErp();

  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState<string>('');
  const [statusTab, setStatusTab] = useState<'Todos' | SalesStatus>('Todos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingOp, setEditingOp] = useState<SalesOperation | null>(null);
  const [detailModalOp, setDetailModalOp] = useState<SalesOperation | null>(null);
  const [crmModalOp, setCrmModalOp] = useState<SalesOperation | null>(null);

  // Form states
  const [orgInput, setOrgInput] = useState('');
  const [serviceKey, setServiceKey] = useState<SalesOperation['serviceCategoryKey'] | ''>('');
  const [nodesCount, setNodesCount] = useState<string>('18');
  const [environment, setEnvironment] = useState('Parque Recreativo');
  const [estimatedAmount, setEstimatedAmount] = useState('290000');
  const [deadlineDate, setDeadlineDate] = useState('2025-06-15');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (pendingAction === 'open-sales-drawer') {
      openNewDrawer();
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const openNewDrawer = () => {
    setEditingOp(null);
    setOrgInput('');
    setServiceKey('');
    setNodesCount('18');
    setEnvironment('Parque Recreativo');
    setEstimatedAmount('290000');
    setDeadlineDate('2025-06-15');
    setNotes('');
    setDrawerOpen(true);
  };

  const openEditDrawer = (op: SalesOperation) => {
    setEditingOp(op);
    setOrgInput(`${op.organization} (${op.crmOrgId})`);
    setServiceKey(op.serviceCategoryKey);
    setNodesCount(String(op.nodesCount));
    setEnvironment(op.environment);
    setEstimatedAmount(String(op.estimatedAmount));
    setDeadlineDate(op.deadlineDate || '2025-06-15');
    setNotes(op.notes || '');
    setDrawerOpen(true);
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { Todos: salesOperations.length };
    STATUS_TABS.slice(1).forEach((st) => {
      counts[st] = salesOperations.filter((op) => op.status === st).length;
    });
    return counts;
  }, [salesOperations]);

  const filteredOperations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return salesOperations.filter((op) => {
      const matchesStatus = statusTab === 'Todos' || op.status === statusTab;
      const matchesService = !serviceFilter || op.serviceCategoryKey === serviceFilter;
      const matchesQuery =
        !q ||
        op.id.toLowerCase().includes(q) ||
        op.organization.toLowerCase().includes(q) ||
        op.crmOrgId.toLowerCase().includes(q) ||
        op.responsible.toLowerCase().includes(q);
      return matchesStatus && matchesService && matchesQuery;
    });
  }, [salesOperations, statusTab, serviceFilter, searchTerm]);

  const kpiStats = useMemo(() => {
    const basePipeline = 2180000;
    const extraPipeline = salesOperations
      .filter((op) => op.id.startsWith('OP-2025-'))
      .reduce((sum, op) => sum + op.estimatedAmount, 0);
    const totalNodes =
      145 +
      salesOperations
        .filter((op) => op.id.startsWith('OP-2025-'))
        .reduce((sum, op) => sum + op.nodesCount, 0);
    const approvedCount = salesOperations.filter(
      (op) => op.status === 'Aprobado' || op.status === 'En Proceso' || op.status === 'Finalizado'
    ).length;
    const totalVal = 28 + Math.max(0, approvedCount - 3);
    const rate = ((totalVal / (32 + Math.max(0, salesOperations.length - 5))) * 100).toFixed(1);
    return {
      pipeline: basePipeline + extraPipeline,
      activeQuotesCount: 8 + Math.max(0, salesOperations.length - 5),
      totalNodes,
      approvalRate: rate,
      validatedLabel: `${totalVal} / ${32 + Math.max(0, salesOperations.length - 5)} Validadas`,
    };
  }, [salesOperations]);

  const handleExportCsv = () => {
    downloadCsv(
      'Clic_Seguro_Ventas_y_Servicios.csv',
      ['ID', 'Organización', 'CRM ID', 'Entorno', 'Servicio', 'Fecha', 'Nodos', 'Importe MXN', 'Estado', 'Responsable'],
      filteredOperations.map((op) => [
        op.id,
        op.organization,
        op.crmOrgId,
        op.environment,
        op.serviceType,
        op.registrationDate,
        op.nodesCount,
        op.estimatedAmount,
        op.status,
        op.responsible,
      ])
    );
    pushToast(
      'Archivo CSV exportado',
      `Se descargaron ${filteredOperations.length} operaciones comerciales con metadatos CRM y ERP.`
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedAmount = Number(String(estimatedAmount).replace(/[^0-9.]/g, '')) || 150000;
    const parsedNodes = Math.max(1, Number(nodesCount) || 10);
    const selectedService =
      SERVICE_OPTIONS.find((s) => s.key === serviceKey) ?? SERVICE_OPTIONS[0];

    const crmMatch = orgInput.match(/\((CRM-ORG-\d+)\)/);
    const orgName = orgInput.replace(/\s*\(CRM-ORG-\d+\)/, '').trim() || 'Nueva Organización';
    const crmId = crmMatch ? crmMatch[1] : `CRM-ORG-${Math.floor(600 + Math.random() * 350)}`;

    if (editingOp) {
      updateSalesOperation(editingOp.id, {
        organization: orgName,
        crmOrgId: crmId,
        serviceCategoryKey: selectedService.key,
        serviceType: selectedService.label,
        nodesCount: parsedNodes,
        environment,
        estimatedAmount: cleanedAmount,
        deadlineDate,
        notes,
      });
    } else {
      addSalesOperation({
        organization: orgName,
        crmOrgId: crmId,
        environment,
        serviceType: selectedService.label,
        serviceCategoryKey: selectedService.key,
        deadlineDate,
        nodesCount: parsedNodes,
        estimatedAmount: cleanedAmount,
        status: 'Pendiente Aprobación',
        responsible: 'Ing. A. Morales',
        responsibleInitials: 'AM',
        responsibleRole: 'Director Operaciones & ERP',
        notes,
      });
    }
    setDrawerOpen(false);
  };

  const handleGenerateScmOrder = (op: SalesOperation) => {
    addPurchaseOrder({
      supplierId: 'PRV-001',
      sku: 'COMP-LORA-01',
      quantity: op.nodesCount,
      unitCost: 280,
      estimatedDate: '28 Mar 2025',
      scmBatchNote: `Asignación automática para ${op.id} (${op.organization})`,
      status: 'Pendiente de Aprobación',
    });
    setActiveRoute('compras-y-adquisiciones');
  };

  const renderStatusBadge = (status: SalesStatus) => {
    switch (status) {
      case 'Aprobado':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary-container/15 text-tertiary text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
            Aprobado
          </span>
        );
      case 'En Proceso':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-container/15 text-primary text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            En Proceso
          </span>
        );
      case 'Cotización':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f2b84b]/20 text-[#855900] text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#855900]" />
            Cotización
          </span>
        );
      case 'Pendiente Aprobación':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            Pendiente Aprobación
          </span>
        );
      case 'Finalizado':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-inverse-surface/10 text-inverse-surface text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-inverse-surface" />
            Finalizado
          </span>
        );
      case 'Cancelado':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-error text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-error" />
            Cancelado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-outline" />
            {status}
          </span>
        );
    }
  };

  const renderServiceIcon = (key: SalesOperation['serviceCategoryKey']) => {
    switch (key) {
      case 'red':
        return <Router className="w-4 h-4 text-primary shrink-0" />;
      case 'botones':
        return <Radio className="w-4 h-4 text-secondary shrink-0" />;
      case 'cobertura':
        return <Network className="w-4 h-4 text-tertiary shrink-0" />;
      case 'mantenimiento':
        return <Wrench className="w-4 h-4 text-outline shrink-0" />;
      default:
        return <Activity className="w-4 h-4 text-tertiary shrink-0" />;
    }
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-primary-container/15 text-primary font-mono text-[11px] font-semibold uppercase tracking-wider">
              Módulo Comercial · ERP-SCM-CRM
            </span>
            <span className="inline-flex items-center gap-1 text-tertiary text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" /> Sincronizado en tiempo real
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-on-surface tracking-tight leading-tight">
            Gestión de Ventas y Servicios
          </h1>
          <p className="text-[14px] text-on-surface-variant max-w-3xl">
            Consolidación operativa de cotizaciones, implementaciones y contratos de cobertura de
            emergencia LoRa para reservas, municipios y áreas naturales protegidas.
          </p>
        </div>

        <button
          onClick={openNewDrawer}
          className="flex items-center gap-2 px-4 h-10 rounded-xl bg-primary text-on-primary text-[13px] font-semibold shadow-sm hover:bg-primary-container transition-all shrink-0 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Registrar Nueva Operación de Servicio</span>
        </button>
      </div>

      {/* KPI / Telemetry Metrics Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Pipeline */}
        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Pipeline de Servicios Activos
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {formatMXN(kpiStats.pipeline)}
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant">MXN</span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant text-[12px] pt-1">
            <span className="inline-flex items-center gap-1 text-tertiary text-[11px] font-semibold bg-tertiary-container/10 px-1.5 py-0.5 rounded">
              <TrendingUp className="w-3.5 h-3.5" /> +14.8%
            </span>
            <span className="truncate tabular-nums">
              {kpiStats.activeQuotesCount} cotizaciones y órdenes en curso
            </span>
          </div>
          <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none pr-2 pb-1">
            <svg fill="none" height="34" viewBox="0 0 110 34" width="110">
              <path
                className="text-primary"
                d="M2 28 C 20 28, 25 15, 45 18 C 65 21, 75 8, 90 12 C 98 14, 102 4, 108 3"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>

        {/* Metric 2: Nodos Comprometidos */}
        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Nodos Comprometidos (LoRa)
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.totalNodes}
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant">
              Botones de Pánico
            </span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant text-[12px] pt-1">
            <span className="inline-flex items-center gap-1 text-primary text-[11px] font-semibold bg-primary-container/10 px-1.5 py-0.5 rounded">
              <Network className="w-3.5 h-3.5" /> 5 Redes LoRaWAN
            </span>
            <span className="truncate">Despliegue operativo previsto Q2-Q3</span>
          </div>
          <div className="absolute -right-3 -bottom-3 opacity-10 pointer-events-none">
            <svg className="text-secondary" fill="currentColor" height="80" viewBox="0 0 80 80" width="80">
              <circle cx="40" cy="40" fill="none" r="30" stroke="currentColor" strokeWidth="8" />
            </svg>
          </div>
        </div>

        {/* Metric 3: Tasa de Aprobación */}
        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Tasa de Aprobación CRM/ERP
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-tertiary">
              <BadgeCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.approvalRate}%
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant">
              Conversión Comercial
            </span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant text-[12px] pt-1 gap-3">
            <div className="flex-1 max-w-[120px] bg-surface-container-high h-2 rounded-full overflow-hidden">
              <div
                className="bg-tertiary h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Number(kpiStats.approvalRate))}%` }}
              />
            </div>
            <span className="text-[11px] text-on-surface font-semibold tabular-nums">
              {kpiStats.validatedLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Section: Filters + Table */}
      <div className="flex flex-col gap-4 bg-surface-container-lowest p-4 rounded-xl shadow-sm">
        {/* Filter Control Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 bg-surface-container-low p-2 rounded-xl">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative min-w-[220px] flex-1">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar organización, ID operación..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
              />
            </div>

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
            >
              <option value="">Todos los Servicios</option>
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant text-[12px] shadow-xs">
              <Calendar className="w-4 h-4 text-outline" />
              <span>Ene 2025 - Mar 2025</span>
            </div>
          </div>

          <button
            onClick={handleExportCsv}
            className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-colors text-[13px] font-semibold shadow-xs shrink-0"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Exportar CSV</span>
          </button>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
          {STATUS_TABS.map((tab) => {
            const active = statusTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setStatusTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {tab} ({statusCounts[tab] ?? 0})
              </button>
            );
          })}
        </div>

        {/* Operations Table */}
        <div className="overflow-x-auto rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="bg-surface-container-low text-on-surface-variant text-[11px] font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3">ID Operación</th>
                <th className="py-3 px-3">Organización Cliente</th>
                <th className="py-3 px-3">Tipo de Servicio</th>
                <th className="py-3 px-3">Fecha Reg.</th>
                <th className="py-3 px-3 text-center">Nodos LoRa</th>
                <th className="py-3 px-3 text-right">Importe Estimado</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3">Responsable</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-on-surface">
              {filteredOperations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-on-surface-variant">
                    <div className="flex flex-col items-center gap-2">
                      <span>No hay operaciones que coincidan con los filtros seleccionados.</span>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setServiceFilter('');
                          setStatusTab('Todos');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[12px] font-semibold"
                      >
                        Restablecer filtros
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOperations.map((op) => (
                  <tr key={op.id} className="hover:bg-surface-container-low/70 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono text-[12px] font-semibold text-primary">
                        {op.id}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] text-on-surface font-semibold">
                          {op.organization}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-mono text-[10px]">
                            {op.crmOrgId}
                          </span>
                          <span className="text-[11px] text-tertiary">
                            Entorno: {op.environment}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-[220px]">
                      <div className="flex items-center gap-1.5">
                        {renderServiceIcon(op.serviceCategoryKey)}
                        <span className="truncate">{op.serviceType}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-on-surface-variant whitespace-nowrap tabular-nums">
                      {op.registrationDate}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-mono text-[11px] font-semibold tabular-nums">
                        {op.nodesCount} nodos
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold whitespace-nowrap tabular-nums font-mono">
                      {formatMXN(op.estimatedAmount)} MXN
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">{renderStatusBadge(op.status)}</td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                          {op.responsibleInitials}
                        </div>
                        <span className="text-[12px] text-on-surface truncate">
                          {op.responsible}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setDetailModalOp(op)}
                          className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                          title="Ver Detalle Operativo"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setCrmModalOp(op)}
                          className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                          title="Ficha de Cliente CRM"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                        {op.status === 'Aprobado' && (
                          <button
                            onClick={() => handleGenerateScmOrder(op)}
                            className="px-2 py-1 rounded bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed text-[11px] font-semibold flex items-center gap-1 transition-colors"
                            title="Generar Orden SCM"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Orden SCM</span>
                          </button>
                        )}
                        {(op.status === 'Cotización' || op.status === 'Pendiente Aprobación') && (
                          <button
                            onClick={() => updateSalesStatus(op.id, 'Aprobado')}
                            className="px-2 py-1 rounded bg-primary text-on-primary text-[11px] font-semibold hover:bg-primary-container transition-colors"
                          >
                            Aprobar
                          </button>
                        )}
                        <button
                          onClick={() => openEditDrawer(op)}
                          className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                          title="Editar Parámetros"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Summary & Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 text-on-surface-variant text-[12px]">
          <span>
            Mostrando <strong className="text-on-surface">{filteredOperations.length}</strong> de{' '}
            <strong className="text-on-surface">{salesOperations.length}</strong> operaciones
            registradas
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled
              className="p-1.5 rounded bg-surface-container text-outline cursor-not-allowed"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 py-1 rounded bg-primary text-on-primary text-[11px] font-bold">
              1
            </span>
            <button
              disabled
              className="p-1.5 rounded bg-surface-container text-outline cursor-not-allowed"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Operational Architecture Context Grid (ERP SCM CRM Linkage) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-primary">
              <Network className="w-5 h-5" />
              <span className="text-[15px] font-semibold">Enlace de Requerimientos CRM</span>
            </div>
            <p className="text-[12.5px] text-on-surface-variant leading-relaxed">
              Las solicitudes comerciales aprobadas transfieren automáticamente los planos
              cartográficos y las coordenadas de guardaparques para la calibración LoRa.
            </p>
          </div>
          <div className="mt-4 p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface">
              Sincronización Automática
            </span>
            <span className="font-mono text-[11px] text-tertiary font-bold">100% ACTIVA</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-secondary">
              <Package className="w-5 h-5" />
              <span className="text-[15px] font-semibold">Asignación de Materiales SCM</span>
            </div>
            <p className="text-[12.5px] text-on-surface-variant leading-relaxed">
              Cada botón de emergencia comprometido reserva gabinetes IP67, antenas helicoidales y
              microcontroladores Semtech SX1262 en el Almacén Central.
            </p>
          </div>
          <div className="mt-4 p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface">
              Stock de Transpondedores
            </span>
            <span className="font-mono text-[11px] text-primary font-bold">
              320 UNIDADES DISPONIBLES
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-tertiary">
              <TrendingUp className="w-5 h-5" />
              <span className="text-[15px] font-semibold">Presupuestos & Costeo Dinámico</span>
            </div>
            <p className="text-[12.5px] text-on-surface-variant leading-relaxed">
              El ERP desglosa costos de mano de obra en campo, viáticos de instaladores y
              amortización de repetidoras solares autónomas en cada contrato.
            </p>
          </div>
          <div className="mt-4 p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between">
            <span className="text-[11px] font-semibold text-on-surface">
              Margen Bruto Ponderado
            </span>
            <span className="font-mono text-[11px] text-tertiary font-bold">41.2% ESTABLE</span>
          </div>
        </div>
      </div>

      {/* Architectural Footer Note */}
      <div className="p-4 rounded-xl bg-surface-container-low text-on-surface-variant flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
            Arquitectura Unificada Clic Seguro
          </span>
          <p className="text-[13px] text-on-surface">
            Las operaciones de servicio relacionan los requerimientos del CRM con la asignación de
            materiales en SCM y el análisis de costos en ERP.
          </p>
        </div>
      </div>

      {/* Slide-out Registration / Edit Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/50 backdrop-blur-xs z-50 flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-surface-container-lowest shadow-2xl flex flex-col h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between border-b border-surface-container">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <h2 className="text-[16px] font-bold text-on-surface">
                    {editingOp
                      ? `Editar Operación ${editingOp.id}`
                      : 'Registrar Nueva Operación de Servicio'}
                  </h2>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    Formulario Administrativo Integrado CRM / ERP
                  </span>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant"
                aria-label="Cerrar formulario"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex-1 overflow-y-auto p-6 flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                  Organización Cliente (CRM) <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  list="crm-org-list"
                  required
                  value={orgInput}
                  onChange={(e) => setOrgInput(e.target.value)}
                  placeholder="Escriba o seleccione organización..."
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                />
                <datalist id="crm-org-list">
                  {CRM_ORGANIZATIONS_AUTOCOMPLETE.map((org) => (
                    <option key={org} value={org} />
                  ))}
                </datalist>
                <span className="text-[11px] text-on-surface-variant">
                  Búsqueda autocompletable vinculada a registros vigentes del CRM.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                  Tipo de Servicio <span className="text-error">*</span>
                </label>
                <select
                  required
                  value={serviceKey}
                  onChange={(e) =>
                    setServiceKey(e.target.value as SalesOperation['serviceCategoryKey'])
                  }
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                >
                  <option value="" disabled>
                    Seleccione el paquete de servicio...
                  </option>
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                    Cantidad de Nodos LoRa <span className="text-error">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={250}
                    required
                    value={nodesCount}
                    onChange={(e) => setNodesCount(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-mono focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                    Entorno Natural / Topografía <span className="text-error">*</span>
                  </label>
                  <select
                    required
                    value={environment}
                    onChange={(e) => setEnvironment(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  >
                    <option value="Parque Recreativo">Parque Recreativo</option>
                    <option value="Bosque / Selva Alta">Bosque / Selva Alta</option>
                    <option value="Playa / Entorno Costero">Playa / Entorno Costero</option>
                    <option value="Zona Rural / Quebrada">Zona Rural / Quebrada</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                    Costo Estimado (MXN) <span className="text-error">*</span>
                  </label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={estimatedAmount}
                    onChange={(e) => setEstimatedAmount(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-mono focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                    Fecha Límite Despliegue <span className="text-error">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-on-surface font-semibold uppercase tracking-wider">
                  Observaciones y Requisitos Técnicos
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Indicar requerimientos de mástiles solares, radiobases repetidoras gateway o consideraciones de cobertura..."
                  className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="p-3 rounded-lg bg-secondary-container/30 text-on-secondary-container flex items-start gap-2 text-[12px]">
                <ShieldCheck className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <span>
                  Al guardar este registro administrativo, se creará un pre-compromiso de materiales
                  en el módulo SCM y se notificará al área de proyectos para validación técnica.
                </span>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-end gap-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="h-10 px-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold shadow-sm flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar Registro Administrativo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Operational Detail Modal */}
      {detailModalOp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setDetailModalOp(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-lg rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] font-bold text-primary">
                  {detailModalOp.id} · {detailModalOp.crmOrgId}
                </div>
                <h3 className="text-[16px] font-bold text-on-surface">
                  {detailModalOp.organization}
                </h3>
              </div>
              <button
                onClick={() => setDetailModalOp(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-3 text-[13px]">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-[11px] text-outline">Tipo de Servicio</div>
                  <div className="font-semibold text-on-surface mt-0.5">
                    {detailModalOp.serviceType}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-[11px] text-outline">Nodos Comprometidos</div>
                  <div className="font-mono font-bold text-primary mt-0.5 tabular-nums">
                    {detailModalOp.nodesCount} botones LoRa
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-[11px] text-outline">Importe Estimado</div>
                  <div className="font-mono font-bold text-tertiary mt-0.5 tabular-nums">
                    {formatMXN(detailModalOp.estimatedAmount)} MXN
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-[11px] text-outline">Responsable</div>
                  <div className="font-semibold text-on-surface mt-0.5">
                    {detailModalOp.responsible}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-[11px] text-outline mb-1">Notas Técnicas</div>
                <p className="text-on-surface-variant">
                  {detailModalOp.notes || 'Sin observaciones técnicas adicionales registradas.'}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div>{renderStatusBadge(detailModalOp.status)}</div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const op = detailModalOp;
                      setDetailModalOp(null);
                      handleGenerateScmOrder(op);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-[12px] font-semibold hover:bg-secondary-fixed"
                  >
                    Reservar Hardware SCM
                  </button>
                  <button
                    onClick={() => setDetailModalOp(null)}
                    className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface text-[12px] font-semibold"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CRM Client Sheet Modal */}
      {crmModalOp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setCrmModalOp(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] opacity-80">
                  Ficha CRM · {crmModalOp.crmOrgId}
                </div>
                <h3 className="text-[16px] font-bold">{crmModalOp.organization}</h3>
              </div>
              <button
                onClick={() => setCrmModalOp(null)}
                className="p-1 rounded hover:bg-on-primary/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-3 text-[13px]">
              <div className="flex justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Entorno Topográfico:</span>
                <span className="font-semibold text-on-surface">{crmModalOp.environment}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Ejecutivo Asignado:</span>
                <span className="font-semibold text-on-surface">{crmModalOp.responsible}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-surface-container">
                <span className="text-on-surface-variant">Fecha Compromiso:</span>
                <span className="font-mono text-on-surface">{crmModalOp.deadlineDate}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-on-surface-variant">Sincronización CRM:</span>
                <span className="text-tertiary font-semibold">Vigente · Activa</span>
              </div>
              <button
                onClick={() => setCrmModalOp(null)}
                className="mt-2 w-full py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-semibold"
              >
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
