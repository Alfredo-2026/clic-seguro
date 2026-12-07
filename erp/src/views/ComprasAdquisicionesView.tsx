import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  BatteryCharging,
  Clock,
  Cpu,
  Download,
  Eye,
  FileText,
  Filter,
  Mail,
  Navigation,
  PackageCheck,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Trash2,
  Truck,
  Volume2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useErp } from '../context/ErpContext';
import { ASSETS } from '../data/seedData';
import type { PurchaseOrder, PurchaseStatus } from '../types/erp';
import { downloadCsv, formatMXN } from '../utils/formatters';

const PO_STATUS_TABS: ('Todas' | PurchaseStatus)[] = [
  'Todas',
  'Borrador',
  'Pendiente de Aprobación',
  'Aprobada',
  'Enviada al Proveedor',
  'En Tránsito',
  'Recibida',
];

export const ComprasAdquisicionesView: React.FC = () => {
  const {
    purchaseOrders,
    suppliers,
    inventory,
    addPurchaseOrder,
    approvePurchaseOrder,
    receivePurchaseOrder,
    deleteDraftPurchaseOrder,
    pendingAction,
    setPendingAction,
    pushToast,
  } = useErp();

  const [statusFilter, setStatusFilter] = useState<'Todas' | PurchaseStatus>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);

  // New Purchase Order form
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? 'PRV-001');
  const [sku, setSku] = useState(inventory[0]?.sku ?? 'COMP-LORA-01');
  const [quantity, setQuantity] = useState('50');
  const [unitCost, setUnitCost] = useState('280');
  const [estimatedDate, setEstimatedDate] = useState('28 Mar 2025');
  const [scmBatchNote, setScmBatchNote] = useState('Reabastecimiento Lote Hardware #2025-Q1');

  useEffect(() => {
    if (pendingAction === 'open-purchase-modal') {
      setNewOrderModalOpen(true);
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const statusCounts = useMemo(() => {
    const baseOffset = 28; // matches 34 total in Stitch demo when 6 orders exist
    const map: Record<string, number> = {
      Todas: purchaseOrders.length + baseOffset,
      Borrador: purchaseOrders.filter((p) => p.status === 'Borrador').length + 2,
      'Pendiente de Aprobación':
        purchaseOrders.filter((p) => p.status === 'Pendiente de Aprobación').length + 1,
      Aprobada: purchaseOrders.filter((p) => p.status === 'Aprobada').length + 3,
      'Enviada al Proveedor':
        purchaseOrders.filter((p) => p.status === 'Enviada al Proveedor').length + 4,
      'En Tránsito': purchaseOrders.filter((p) => p.status === 'En Tránsito').length + 2,
      Recibida: purchaseOrders.filter((p) => p.status === 'Recibida').length + 16,
    };
    return map;
  }, [purchaseOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      const matchesStatus = statusFilter === 'Todas' || po.status === statusFilter;
      const matchesQuery =
        !q ||
        po.id.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.componentSummary.toLowerCase().includes(q) ||
        po.componentSpec.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [purchaseOrders, statusFilter, searchQuery]);

  const kpiStats = useMemo(() => {
    const activeOrders = purchaseOrders.filter(
      (p) => p.status !== 'Recibida' && p.status !== 'Borrador'
    ).length + 4;
    const extraSpend = purchaseOrders
      .filter((p) => Number(p.id.replace('OC-', '')) > 6)
      .reduce((sum, p) => sum + p.totalWithTax, 0);
    return {
      activeOrders,
      monthlySpend: 318500 + extraSpend,
      certifiedSuppliers: suppliers.length + 2,
      avgLeadTime: '4.8',
    };
  }, [purchaseOrders, suppliers.length]);

  const criticalComponents = useMemo(() => {
    const lora = inventory.find((i) => i.sku === 'COMP-LORA-01');
    const bat = inventory.find((i) => i.sku === 'COMP-BAT-03');
    const solar = inventory.find((i) => i.sku === 'COMP-SOLAR-04');
    return {
      loraStock: lora ? lora.stock : 145,
      batStock: bat ? bat.stock : 14,
      solarStock: solar ? solar.stock : 95,
    };
  }, [inventory]);

  const handleExportCsv = () => {
    downloadCsv(
      'Clic_Seguro_Ordenes_Compra_SCM.csv',
      ['ID Orden', 'Proveedor', 'RFC', 'Fecha Solicitud', 'Entrega Est.', 'Componentes', 'Cantidad', 'Costo Unit.', 'Total MXN', 'Estado'],
      filteredOrders.map((po) => [
        po.id,
        po.supplierName,
        po.supplierRfc,
        po.requestDate,
        po.estimatedDate,
        po.componentSummary,
        po.quantity,
        po.unitCost,
        po.totalWithTax,
        po.status,
      ])
    );
    pushToast('Exportación completada', `Se exportaron ${filteredOrders.length} órdenes de compra SCM.`);
  };

  const handleDownloadInvoiceDemo = (po: PurchaseOrder) => {
    downloadCsv(
      `Factura_Demo_${po.id}.csv`,
      ['Folio', 'Proveedor', 'RFC', 'SKU', 'Descripción', 'Cantidad', 'Costo Unitario', 'Total c/IVA MXN'],
      po.items.map((item) => [
        po.id,
        po.supplierName,
        po.supplierRfc,
        item.sku,
        item.name,
        item.quantity,
        item.unitCost,
        po.totalWithTax,
      ])
    );
    pushToast(
      `Comprobante ${po.id} descargado`,
      'Se generó el desglose fiscal simulado (CFDI Demo) en formato tabular.'
    );
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addPurchaseOrder({
      supplierId,
      sku,
      quantity: Math.max(1, Number(quantity) || 10),
      unitCost: Math.max(1, Number(unitCost) || 100),
      estimatedDate,
      scmBatchNote,
      status: 'Pendiente de Aprobación',
    });
    setNewOrderModalOpen(false);
    setSelectedOrder(created);
  };

  const renderComponentIcon = (iconName: PurchaseOrder['iconName']) => {
    switch (iconName) {
      case 'memory':
        return <Cpu className="w-3.5 h-3.5" />;
      case 'battery':
        return <BatteryCharging className="w-3.5 h-3.5" />;
      case 'solar':
        return <Sun className="w-3.5 h-3.5" />;
      case 'emergency':
        return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'electrical':
        return <Zap className="w-3.5 h-3.5" />;
      default:
        return <Volume2 className="w-3.5 h-3.5" />;
    }
  };

  const renderStatusPill = (status: PurchaseStatus) => {
    switch (status) {
      case 'Aprobada':
      case 'Recibida':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-tertiary-container/15 text-tertiary font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
            {status}
          </span>
        );
      case 'En Tránsito':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-secondary-container text-on-secondary-container font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            En Tránsito
          </span>
        );
      case 'Enviada al Proveedor':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-primary-fixed text-on-primary-fixed-variant font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Enviada al Prov.
          </span>
        );
      case 'Pendiente de Aprobación':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-surface-container-highest text-on-surface-variant font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-outline" />
            Pend. Aprobación
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-surface-container text-on-surface-variant font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-outline" />
            {status}
          </span>
        );
    }
  };

  const handleSkuChange = (nextSku: string) => {
    setSku(nextSku);
    const found = inventory.find((i) => i.sku === nextSku);
    if (found) setUnitCost(String(found.unitCost));
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Disclaimer Banner */}
      <div className="p-3 bg-surface-container-high rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
          <span className="text-[12.5px] text-on-surface-variant font-medium">
            <strong className="text-on-surface">Aviso de Modo Demostración SCM:</strong> Registros
            administrativos con fines de planeación y demostración. No se realizan transacciones
            bancarias reales ni contacto automatizado.
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-outline shrink-0">
          <span className="w-2 h-2 rounded-full bg-tertiary" />
          <span>CONEXIÓN SCM ACTIVA</span>
        </div>
      </div>

      {/* Header Section with Procurement Flow Pipeline */}
      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                SCM & Logística de Suministro
              </span>
              <span className="text-outline">·</span>
              <span className="font-mono text-[12px] text-on-surface-variant">
                Lote Hardware #2025-Q1
              </span>
            </div>
            <h1 className="text-[24px] font-bold text-on-surface tracking-tight">
              Compras y Adquisiciones
            </h1>
            <p className="text-[14px] text-on-surface-variant mt-1 max-w-2xl">
              Abastecimiento de semiconductores críticos LoRa, subensambles fotovoltaicos y
              componentes electromecánicos para ensamblaje de postes y botones de pánico.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setSelectedOrder(purchaseOrders[0] ?? null)}
              className="flex items-center gap-1.5 h-10 px-4 rounded bg-surface-container-high text-on-surface text-[13px] font-semibold hover:bg-surface-container-highest transition-colors whitespace-nowrap"
            >
              <Receipt className="w-4 h-4" />
              <span>Ver OC-0001 (Demo)</span>
            </button>
            <button
              onClick={() => setNewOrderModalOpen(true)}
              className="flex items-center gap-2 h-10 px-4 rounded bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors shadow-sm whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>+ Nueva Orden de Compra</span>
            </button>
          </div>
        </div>

        {/* Procurement Flow Pipeline */}
        <div className="bg-surface-container-low p-4 rounded-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
              Flujo Integrado de Adquisición de Hardware
            </span>
            <span className="font-mono text-[11px] text-primary font-semibold">
              Sincronizado con Almacén & ERP Costos
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-center">
            {[
              { step: 1, title: 'Identificar necesidad', sub: 'Alerta BOM / LoRa', active: false },
              { step: 2, title: 'Verificar stock', sub: 'Inventario mínimo', active: false },
              { step: 3, title: 'Proveedor', sub: 'Contratos activos', active: false },
              { step: 4, title: 'Orden (OC)', sub: 'Generación legal', active: true },
              { step: 5, title: 'Recepción', sub: 'Control QA física', active: false },
              { step: 6, title: 'ERP Costos', sub: 'Asignación contable', success: true },
            ].map((item) => (
              <div
                key={item.step}
                className="flex flex-col items-center p-2.5 rounded bg-surface-container-lowest"
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs mb-1 ${
                    item.active
                      ? 'bg-primary-container text-on-primary-container shadow-sm'
                      : item.success
                        ? 'bg-tertiary-container/20 text-tertiary'
                        : 'bg-primary/10 text-primary'
                  }`}
                >
                  {item.step}
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    item.active
                      ? 'text-primary'
                      : item.success
                        ? 'text-tertiary'
                        : 'text-on-surface'
                  }`}
                >
                  {item.title}
                </span>
                <span className="text-[11px] text-on-surface-variant">{item.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
              Órdenes Activas
            </span>
            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed-variant">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.activeOrders}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] bg-secondary-container text-on-secondary-container font-semibold">
                En gestión operativa
              </span>
              <span className="text-[12px] text-on-surface-variant">vs 12 mes ant.</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
              Gasto Mensual Adquisición
            </span>
            <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed-variant">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-[26px] font-bold text-on-surface tabular-nums font-mono">
              {formatMXN(kpiStats.monthlySpend)}{' '}
              <span className="text-[13px] text-on-surface-variant font-normal">MXN</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-semibold">
                +8.4% asignado
              </span>
              <span className="text-[12px] text-on-surface-variant">dentro de presupuesto</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
              Proveedores Certificados
            </span>
            <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
              <BadgeCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.certifiedSuppliers}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] bg-surface-container text-on-surface font-semibold">
                Contratos Vigentes
              </span>
              <span className="text-[12px] text-on-surface-variant">100% validados ISO</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
              Tiempo Promedio Entrega
            </span>
            <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-[28px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.avgLeadTime}{' '}
              <span className="text-[13px] text-on-surface-variant font-normal">días hábiles</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] bg-tertiary/10 text-tertiary font-semibold">
                -0.7 días vs prom
              </span>
              <span className="text-[12px] text-on-surface-variant">lead-time óptimo</span>
            </div>
          </div>
        </div>
      </div>

      {/* State Navigation Filters & Actions */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {PO_STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded text-[12.5px] whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary font-semibold shadow-xs'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'
                }`}
              >
                {tab} ({statusCounts[tab] ?? 0})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex-1 md:w-64">
            <Filter className="w-4 h-4 text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar por componente o proveedor..."
              className="w-full h-8 pl-8 pr-3 bg-surface-container-low text-on-surface text-[12px] rounded focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            onClick={handleExportCsv}
            className="h-8 px-2.5 rounded bg-surface-container-low hover:bg-surface-container text-on-surface-variant text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exportar XLS</span>
          </button>
        </div>
      </div>

      {/* Main Purchase Orders Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low h-10 text-[11px] font-semibold text-on-surface uppercase tracking-wider">
                <th className="px-4">ID Orden</th>
                <th className="px-4">Proveedor</th>
                <th className="px-4">Fechas (Solicitud / Est.)</th>
                <th className="px-4">Componentes Solicitados</th>
                <th className="px-4 text-right">Cant. / Costo Unit.</th>
                <th className="px-4 text-right">Total (MXN)</th>
                <th className="px-4 text-center">Estado</th>
                <th className="px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[13px] text-on-surface">
              {filteredOrders.map((po) => (
                <tr
                  key={po.id}
                  className={`transition-colors ${
                    po.isDemoFocus ? 'hover:bg-primary-fixed/20' : 'hover:bg-surface-container-low'
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-[12px] font-bold text-primary whitespace-nowrap">
                    <button
                      onClick={() => setSelectedOrder(po)}
                      className="flex items-center gap-1.5 hover:underline"
                    >
                      <span>{po.id}</span>
                      {po.isDemoFocus && (
                        <span
                          className="w-2 h-2 rounded-full bg-tertiary"
                          title="Foco principal demo"
                        />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-on-surface">
                        {po.supplierName}
                      </span>
                      <span className="text-[11px] text-on-surface-variant font-mono">
                        RFC: {po.supplierRfc} · ID Prov: {po.supplierId}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-[12px]">{po.requestDate}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          po.status === 'Recibida'
                            ? 'text-tertiary'
                            : po.status === 'Pendiente de Aprobación'
                              ? 'text-error'
                              : po.isDemoFocus
                                ? 'text-primary'
                                : 'text-on-surface-variant'
                        }`}
                      >
                        {po.estimatedDate}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        {renderComponentIcon(po.iconName)}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[13px] font-semibold truncate">
                          {po.componentSummary}
                        </span>
                        <span className="text-[11px] text-on-surface-variant truncate">
                          {po.componentSpec}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                    <span className="font-mono text-[12px] text-on-surface">{po.quantity} uds</span>
                    <br />
                    <span className="text-[11px] text-on-surface-variant font-mono">
                      {formatMXN(po.unitCost, true)} c/u
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                    <span className="text-[14px] font-bold text-on-surface font-mono">
                      {formatMXN(po.totalWithTax, true)}
                    </span>
                    <span className="block text-[10px] text-on-surface-variant">IVA inc.</span>
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    {renderStatusPill(po.status)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      {po.status === 'Pendiente de Aprobación' && (
                        <button
                          onClick={() => approvePurchaseOrder(po.id)}
                          className="px-2 py-1 rounded bg-primary text-on-primary text-[11px] font-semibold hover:bg-primary-container transition-colors"
                        >
                          Aprobar
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedOrder(po)}
                        className="p-1.5 rounded hover:bg-surface-container text-primary transition-colors"
                        title="Ver Detalle Técnico"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {(po.status === 'Aprobada' ||
                        po.status === 'En Tránsito' ||
                        po.status === 'Enviada al Proveedor') && (
                        <button
                          onClick={() => receivePurchaseOrder(po.id)}
                          className="p-1.5 rounded hover:bg-surface-container text-tertiary transition-colors"
                          title="Registrar Recepción en Almacén"
                        >
                          <PackageCheck className="w-4 h-4" />
                        </button>
                      )}
                      {po.status === 'Enviada al Proveedor' && (
                        <button
                          onClick={() =>
                            pushToast(
                              `Solicitud ${po.id} reenviada`,
                              `Copia enviada a ${po.supplierContact || po.supplierName}.`,
                              'info'
                            )
                          }
                          className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant transition-colors"
                          title="Reenviar Solicitud a Proveedor"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                      )}
                      {(po.status === 'Aprobada' || po.status === 'Recibida') && (
                        <button
                          onClick={() => handleDownloadInvoiceDemo(po)}
                          className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant transition-colors"
                          title="Exportar Factura Demo"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                      {po.status === 'Borrador' && (
                        <button
                          onClick={() => deleteDraftPurchaseOrder(po.id)}
                          className="p-1.5 rounded hover:bg-surface-container text-error transition-colors"
                          title="Eliminar Borrador"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px]">
            <span className="text-on-surface-variant">
              Mostrando {filteredOrders.length} de {statusCounts.Todas} órdenes de compra
              registradas
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-outline" />
            <span className="font-mono text-[11px] text-primary font-semibold">
              SCM Link Sincronizado
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled
              className="px-3 py-1 rounded bg-surface-container text-on-surface-variant text-[11px] opacity-50"
            >
              Anterior
            </button>
            <span className="px-3 py-1 rounded bg-primary text-on-primary text-[11px] font-semibold">
              1
            </span>
            <button
              disabled
              className="px-3 py-1 rounded bg-surface-container text-on-surface-variant text-[11px] opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* SCM Stock Verification & Hardware Production Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Visual Hardware Assembly Card */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider text-primary font-semibold">
                Control de Ensamble Físico
              </span>
              <Cpu className="w-4 h-4 text-outline" />
            </div>
            <h3 className="text-[15px] font-bold text-on-surface mb-1">
              Botón de Pánico Urbano v2.4
            </h3>
            <p className="text-[12px] text-on-surface-variant mb-3">
              Cada unidad terminada requiere 1 ESP32 LoRa SX1262, 1 Batería Li-ion, 1 Panel Solar
              6V y 1 Pulsador IP67.
            </p>
            <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3">
              <ImageWithFallback
                src={ASSETS.hardwarePanicButton}
                alt="Ensamble electrónico Botón de Pánico Urbano v2.4"
                fallbackLabel="Botón de Pánico Urbano v2.4"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent flex items-end p-2.5">
                <span className="text-[11px] font-medium text-inverse-on-surface">
                  Línea de Ensamble Central · Almacén Nave 3
                </span>
              </div>
            </div>
          </div>
          <div className="p-2.5 bg-surface-container-low rounded flex items-center justify-between text-[11px] text-on-surface-variant">
            <span>Capacidad mensual proyectada:</span>
            <strong className="text-on-surface font-mono">150 Botones LoRa</strong>
          </div>
        </div>

        {/* Stock Buffer vs Lead Times */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider text-secondary font-semibold">
                Monitoreo de Stock Crítico
              </span>
              <AlertTriangle className="w-4 h-4 text-outline" />
            </div>
            <h3 className="text-[15px] font-bold text-on-surface mb-3">
              Semáforo de Abastecimiento SCM
            </h3>
            <div className="flex flex-col gap-3.5">
              <div>
                <div className="flex justify-between text-[11.5px] mb-1">
                  <span className="text-on-surface font-medium">
                    ESP32 LoRa 915MHz (Stock: {criticalComponents.loraStock} uds)
                  </span>
                  <span className="text-tertiary font-semibold">Óptimo</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-tertiary h-full rounded-full"
                    style={{ width: `${Math.min(100, Math.round((criticalComponents.loraStock / 160) * 100))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11.5px] mb-1">
                  <span className="text-on-surface font-medium">
                    Baterías Li-ion 3.7V (Stock: {criticalComponents.batStock} uds)
                  </span>
                  <span className="text-error font-semibold">Crítico (&lt; 50)</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-error h-full rounded-full"
                    style={{ width: `${Math.min(100, Math.round((criticalComponents.batStock / 50) * 100))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11.5px] mb-1">
                  <span className="text-on-surface font-medium">
                    Paneles Solares 6V 2W (Stock: {criticalComponents.solarStock} uds)
                  </span>
                  <span className="text-primary font-semibold">Buffer Saludable</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{ width: `${Math.min(100, Math.round((criticalComponents.solarStock / 110) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              handleSkuChange('COMP-BAT-03');
              setQuantity('100');
              setNewOrderModalOpen(true);
            }}
            className="mt-4 w-full py-2 rounded-lg bg-error-container/70 hover:bg-error-container text-error text-[12px] font-semibold transition-colors"
          >
            Generar Reorden Urgente de Baterías
          </button>
        </div>

        {/* Active SCM Partner Logistics - Custom SVG Corridor Map */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider text-tertiary font-semibold">
                Logística & Envíos
              </span>
              <Navigation className="w-4 h-4 text-outline" />
            </div>
            <h3 className="text-[15px] font-bold text-on-surface mb-1">
              Rutas de Transporte de Carga
            </h3>
            <p className="text-[12px] text-on-surface-variant mb-3">
              Rastreabilidad de proveedores desde Monterrey, Guadalajara y Ciudad de México hacia
              el hub Clic Seguro Querétaro.
            </p>
            <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-surface-container-low border border-surface-container-high">
              <svg viewBox="0 0 320 140" className="w-full h-full">
                {/* Grid lines */}
                <path
                  d="M0 35 H320 M0 70 H320 M0 105 H320 M80 0 V140 M160 0 V140 M240 0 V140"
                  stroke="#e0e3e5"
                  strokeWidth="0.7"
                />
                {/* Corridor paths to Queretaro (165, 80) */}
                <path
                  d="M 110 24 Q 145 45 165 80"
                  fill="none"
                  stroke="#006283"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <path
                  d="M 65 92 Q 115 88 165 80"
                  fill="none"
                  stroke="#006841"
                  strokeWidth="2.5"
                />
                <path
                  d="M 225 112 Q 195 95 165 80"
                  fill="none"
                  stroke="#247ba0"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {/* Nodes */}
                <circle cx="110" cy="24" r="4.5" fill="#006283" />
                <text x="120" y="27" fontSize="9" fill="#191c1e" fontWeight="600">
                  Monterrey (PRV-001)
                </text>

                <circle cx="65" cy="92" r="4.5" fill="#006841" />
                <text x="14" y="110" fontSize="9" fill="#006841" fontWeight="700">
                  GDL (OC-0002 En Ruta)
                </text>

                <circle cx="225" cy="112" r="4.5" fill="#247ba0" />
                <text x="233" y="115" fontSize="9" fill="#191c1e" fontWeight="600">
                  CDMX
                </text>

                {/* Central Hub Queretaro */}
                <circle cx="165" cy="80" r="8" fill="#006283" fillOpacity="0.18" />
                <circle cx="165" cy="80" r="4.5" fill="#006283" />
                <text x="176" y="77" fontSize="9.5" fill="#006283" fontWeight="700">
                  Hub Querétaro
                </text>
              </svg>
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-surface-container-lowest/95 text-[10px] text-on-surface font-semibold shadow-xs">
                Hub de Ensamble Central
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11.5px] text-on-surface-variant">
            <span>Próxima entrega estimada:</span>
            <span className="text-primary font-bold font-mono">22 Feb (OC-0002)</span>
          </div>
        </div>
      </div>

      {/* MODAL: Detailed Expanded View for Purchase Order */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-3xl rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-bold text-on-surface">
                      Orden de Compra: {selectedOrder.id}
                    </h2>
                    {renderStatusPill(selectedOrder.status)}
                  </div>
                  <span className="text-[12px] text-on-surface-variant">
                    {selectedOrder.componentSummary} · Emitida por Ing. Alejandro Morales
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-surface-container-low rounded-xl">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                    Datos del Proveedor
                  </span>
                  <span className="text-[15px] font-bold text-on-surface">
                    {selectedOrder.supplierName}
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    RFC: {selectedOrder.supplierRfc} · Reg. Fiscal: 601 General de Ley
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Contacto: {selectedOrder.supplierContact || 'Departamento de Ventas'}
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    {selectedOrder.supplierAddress || 'México'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                    Condiciones de Entrega y Destino
                  </span>
                  <span className="text-[15px] font-bold text-primary">
                    {selectedOrder.destination}
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Dirección: Av. Tecnológico #402, Nave 3, Querétaro, QRO.
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Incoterm: {selectedOrder.incoterm}
                  </span>
                  <span className="text-[12px] text-tertiary font-semibold">
                    Trazabilidad SCM: {selectedOrder.scmBatchNote}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] text-on-surface font-semibold">
                    Desglose de Ítems Solicitados
                  </span>
                  <span className="font-mono text-[11px] text-outline">
                    Código SAT: {selectedOrder.items[0]?.satCode || '43201404'}
                  </span>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-high h-9 text-[11px] text-on-surface font-semibold">
                      <th className="px-3">Código</th>
                      <th className="px-3">Descripción Técnica</th>
                      <th className="px-3 text-center">Cant.</th>
                      <th className="px-3 text-right">Costo Unit.</th>
                      <th className="px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container text-[12px] text-on-surface">
                    {selectedOrder.items.map((item) => (
                      <tr key={item.sku}>
                        <td className="px-3 py-2.5 font-mono text-primary font-bold">
                          {item.sku}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="font-semibold text-on-surface">{item.name}</span>
                          <span className="block text-on-surface-variant text-[11px]">
                            {item.technicalDesc}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          {formatMXN(item.unitCost, true)} MXN
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums">
                          {formatMXN(item.quantity * item.unitCost, true)} MXN
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="flex justify-end">
                <div className="w-full sm:w-72 p-3 bg-surface-container-low rounded-xl flex flex-col gap-1.5 text-[12.5px]">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Subtotal:</span>
                    <span className="font-mono text-on-surface font-semibold tabular-nums">
                      {formatMXN(selectedOrder.quantity * selectedOrder.unitCost, true)} MXN
                    </span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>IVA Simulado (16%):</span>
                    <span className="font-mono text-on-surface font-semibold tabular-nums">
                      {formatMXN(selectedOrder.quantity * selectedOrder.unitCost * 0.16, true)} MXN
                    </span>
                  </div>
                  <div className="pt-1.5 mt-1 flex justify-between text-[14px] text-on-surface font-bold bg-surface-container-lowest p-2 rounded">
                    <span>Total Orden:</span>
                    <span className="text-primary font-mono text-[18px] tabular-nums">
                      {formatMXN(selectedOrder.totalWithTax, true)} MXN
                    </span>
                  </div>
                </div>
              </div>

              {/* Audit Log */}
              <div className="p-3 bg-surface-container-low rounded-xl flex flex-col gap-1.5 text-[12px] text-on-surface-variant">
                <span className="text-[11px] uppercase tracking-wide text-on-surface font-semibold">
                  Trazabilidad Interna ERP
                </span>
                {selectedOrder.auditLog.map((log, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        log.level === 'tertiary' ? 'bg-tertiary' : 'bg-primary'
                      }`}
                    />
                    <span>
                      <strong className="font-mono">{log.timestamp}</strong> — {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-outline">
                Simulación Contable · CFDI Pendiente
              </span>
              <div className="flex items-center gap-2">
                {selectedOrder.status !== 'Recibida' && selectedOrder.status !== 'Borrador' && (
                  <button
                    onClick={() => {
                      receivePurchaseOrder(selectedOrder.id);
                      setSelectedOrder(null);
                    }}
                    className="px-3.5 py-1.5 rounded bg-tertiary text-on-tertiary text-[12.5px] font-semibold hover:bg-tertiary-container transition-colors flex items-center gap-1.5"
                  >
                    <PackageCheck className="w-4 h-4" />
                    <span>Recibir en Almacén</span>
                  </button>
                )}
                <button
                  onClick={() => handleDownloadInvoiceDemo(selectedOrder)}
                  className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-[12.5px] font-semibold hover:bg-primary-container transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Exportar Factura Demo</span>
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-3.5 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-[12.5px] font-semibold"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Nueva Orden de Compra */}
      {newOrderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setNewOrderModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-lg rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-on-surface">
                    Nueva Orden de Compra SCM
                  </h2>
                  <p className="text-[11px] text-on-surface-variant">
                    Vinculada a Catálogo Técnico e Inventario Central
                  </p>
                </div>
              </div>
              <button
                onClick={() => setNewOrderModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-5 flex flex-col gap-4 text-[13px]">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                  Proveedor Certificado
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                  Componente / SKU de Almacén
                </label>
                <select
                  value={sku}
                  onChange={(e) => handleSkuChange(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {inventory.map((inv) => (
                    <option key={inv.sku} value={inv.sku}>
                      {inv.sku} — {inv.name} (Stock actual: {inv.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                    Cantidad
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-surface-container-low font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                    Costo Unit. (MXN)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.5"
                    required
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-surface-container-low font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                    Fecha Estimada
                  </label>
                  <input
                    type="text"
                    required
                    value={estimatedDate}
                    onChange={(e) => setEstimatedDate(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-surface-container-low"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                  Nota de Lote / Destino SCM
                </label>
                <input
                  type="text"
                  value={scmBatchNote}
                  onChange={(e) => setScmBatchNote(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-surface-container-low"
                />
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
                <span className="text-on-surface-variant">Total Estimado (IVA 16% inc.):</span>
                <span className="font-mono font-bold text-[16px] text-primary tabular-nums">
                  {formatMXN((Number(quantity) || 0) * (Number(unitCost) || 0) * 1.16, true)} MXN
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewOrderModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-semibold"
                >
                  Emitir Orden de Compra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
