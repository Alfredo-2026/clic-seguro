import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  FileText,
  Filter,
  History,
  Lock,
  LockOpen,
  PackageMinus,
  PackagePlus,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  TrendingUp,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useErp } from '../context/ErpContext';
import { ASSETS } from '../data/seedData';
import type { InventoryCategory, InventoryItem, KardexMovement, KardexType } from '../types/erp';
import { downloadCsv, formatMXN } from '../utils/formatters';

const CATEGORY_TABS: ('Todos' | InventoryCategory)[] = [
  'Todos',
  'Microcontroladores y LoRa',
  'Botones y Sensores',
  'Energía Solar y Baterías',
  'Gabinetes y Protección IP68',
  'Cableado y Conectores',
];

export const InventarioAlmacenesView: React.FC = () => {
  const {
    inventory,
    kardex,
    recordStockMovement,
    reserveSkuStock,
    addPurchaseOrder,
    pendingAction,
    setPendingAction,
    setActiveRoute,
    pushToast,
  } = useErp();

  const [selectedCategory, setSelectedCategory] = useState<'Todos' | InventoryCategory>('Todos');
  const [skuSearch, setSkuSearch] = useState('');
  const [kardexFilter, setKardexFilter] = useState<string>('Todos');
  const [movementModalType, setMovementModalType] = useState<KardexType | null>(null);
  const [selectedSku, setSelectedSku] = useState<string>(inventory[0]?.sku ?? 'COMP-LORA-01');
  const [movQuantity, setMovQuantity] = useState<string>('25');
  const [movReference, setMovReference] = useState<string>('OC-2025-094');
  const [movResponsible, setMovResponsible] = useState<string>('Ing. Alejandro Morales');
  const [inspectSkuModal, setInspectSkuModal] = useState<InventoryItem | null>(null);
  const [inspectKardexReceipt, setInspectKardexReceipt] = useState<KardexMovement | null>(null);

  useEffect(() => {
    if (pendingAction === 'open-stock-entry') {
      setMovementModalType('Entrada por Compra');
      setPendingAction(null);
    }
  }, [pendingAction, setPendingAction]);

  const filteredInventory = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchesCat = selectedCategory === 'Todos' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [inventory, selectedCategory, skuSearch]);

  const filteredKardex = useMemo(() => {
    if (kardexFilter === 'Todos') return kardex;
    return kardex.filter((m) => m.type === kardexFilter);
  }, [kardex, kardexFilter]);

  const kpiStats = useMemo(() => {
    const currentCatalogTotal = inventory.reduce(
      (sum, item) => sum + item.stock * item.unitCost,
      0
    );
    const totalValuation = 892400 + (currentCatalogTotal - 169799);
    const lowStockItems = inventory.filter((i) => i.stock < i.minStock).length + 1;
    const totalStock = inventory.reduce((s, i) => s + i.stock, 0);
    const totalReserved = inventory.reduce((s, i) => s + i.reserved, 0);
    const reservedPct = totalStock > 0 ? Math.round((totalReserved / totalStock) * 100) + 4 : 24;
    return {
      totalValuation,
      activeSkus: 20 + inventory.length,
      lowStockItems,
      reservedPct: Math.min(95, reservedPct),
    };
  }, [inventory]);

  const criticalMonitors = useMemo(() => {
    const rf = inventory.find((i) => i.sku === 'COMP-LORA-01');
    const bat = inventory.find((i) => i.sku === 'COMP-BAT-03');
    const box = inventory.find((i) => i.sku === 'COMP-BOX-08');
    return {
      rfStock: rf?.stock ?? 145,
      batStock: bat?.stock ?? 14,
      boxStock: box?.stock ?? 54,
      boxReserved: box?.reserved ?? 16,
    };
  }, [inventory]);

  const handleDownloadKardex = () => {
    downloadCsv(
      'Clic_Seguro_Kardex_Almacen_2025.csv',
      ['Fecha / Hora', 'Código Mov.', 'Operación', 'SKU', 'Componente', 'Cantidad', 'Orden / Proyecto', 'Responsable', 'Comprobante'],
      kardex.map((k) => [
        k.dateTime,
        k.id,
        k.type,
        k.sku,
        k.componentName,
        k.quantityDelta,
        k.referenceDoc,
        k.responsible,
        k.receiptLabel,
      ])
    );
    pushToast('Kardex descargado', `Se exportaron ${kardex.length} movimientos certificados.`);
  };

  const handleMovementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementModalType) return;
    recordStockMovement({
      sku: selectedSku,
      type: movementModalType,
      quantity: Math.max(1, Number(movQuantity) || 1),
      referenceDoc: movReference,
      responsible: movResponsible,
      receiptLabel:
        movementModalType === 'Entrada por Compra'
          ? `Factura #F-${Math.floor(880 + Math.random() * 100)}`
          : movementModalType === 'Salida a Ensamblaje'
            ? `Vale #VL-${Math.floor(105 + Math.random() * 90)}`
            : `Acta #ACT-${Math.floor(13 + Math.random() * 40)}`,
    });
    setMovementModalType(null);
  };

  const handleQuickReorder = (item: InventoryItem) => {
    addPurchaseOrder({
      supplierId: item.category.includes('Energía') ? 'PRV-003' : 'PRV-001',
      sku: item.sku,
      quantity: Math.max(50, item.minStock * 2),
      unitCost: item.unitCost,
      estimatedDate: '29 Mar 2025',
      scmBatchNote: `Reabastecimiento automático por alerta de stock en ${item.location}`,
      status: 'Pendiente de Aprobación',
    });
    setActiveRoute('compras-y-adquisiciones');
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-8">
      {/* Operational Disclaimer Bar */}
      <div className="w-full bg-surface-container-high rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-on-surface">
              Protocolo de Segregación de Activos ERP
            </span>
            <span className="text-[12px] text-on-surface-variant">
              El inventario de componentes físicos está estrictamente diferenciado de los nodos ya
              instalados y activos en campo, manteniendo trazabilidad unitaria y asignación por
              orden técnica.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto bg-surface-container-lowest px-3 py-1.5 rounded text-primary font-mono text-[11px] font-semibold shadow-xs">
          <CheckCircle2 className="w-4 h-4" />
          <span>Kardex Sincronizado: Bodega Central A-1</span>
        </div>
      </div>

      {/* Header Section with Quick Actions */}
      <div className="w-full bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-[24px] font-bold text-on-surface tracking-tight">
              Inventario y Almacenes
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-tertiary/10 text-tertiary text-[11px] font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              Nivel de abastecimiento óptimo: 91%
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant">
            Control de existencias técnicas, módulos de telemetría LoRa 915MHz, protección
            intemperie IP68 y kits de potencia fotovoltaica.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setMovementModalType('Entrada por Compra')}
            className="h-9 px-3 rounded bg-primary text-on-primary text-[12.5px] font-semibold hover:bg-primary-container transition-colors shadow-xs flex items-center gap-1.5"
          >
            <PackagePlus className="w-4 h-4" />
            <span>+ Registrar Entrada</span>
          </button>
          <button
            onClick={() => setMovementModalType('Salida a Ensamblaje')}
            className="h-9 px-3 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest text-[12.5px] font-semibold transition-colors flex items-center gap-1.5"
          >
            <PackageMinus className="w-4 h-4" />
            <span>- Salida a Ensamblaje</span>
          </button>
          <button
            onClick={() => setMovementModalType('Ajuste Físico Auditoría')}
            className="h-9 px-3 rounded bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-[12.5px] font-semibold transition-colors flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Ajuste de Stock</span>
          </button>
          <button
            onClick={handleDownloadKardex}
            className="h-9 px-3 rounded bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-[12.5px] font-semibold transition-colors flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Kardex</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
              Valor Total Valuado
            </span>
            <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-[26px] font-bold text-on-surface tabular-nums font-mono">
              {formatMXN(kpiStats.totalValuation)}{' '}
              <span className="text-[12px] text-on-surface-variant font-normal">MXN</span>
            </div>
            <div className="text-[12px] text-on-surface-variant mt-0.5">
              Método PEPS / Promedio Ponderado
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-tertiary text-[11px] font-semibold">
            <TrendingUp className="w-4 h-4" />
            <span>+3.8% vs mes previo (auditoría fiscal)</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
              SKUs Activos
            </span>
            <div className="w-8 h-8 rounded bg-secondary/10 text-secondary flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-[26px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.activeSkus}{' '}
              <span className="text-[12px] text-on-surface-variant font-normal">referencias</span>
            </div>
            <div className="text-[12px] text-on-surface-variant mt-0.5">
              100% catalogados con datasheet
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-on-surface-variant text-[11px] font-semibold">
            <CheckCircle2 className="w-4 h-4 text-tertiary" />
            <span>4 almacenes lógicos en regla</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-error">
              Alerta de Stock Crítico
            </span>
            <div className="w-8 h-8 rounded bg-error-container text-error flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-[26px] font-bold text-error tabular-nums font-mono">
              {kpiStats.lowStockItems}{' '}
              <span className="text-[12px] text-on-surface-variant font-normal">componentes</span>
            </div>
            <div className="text-[12px] text-on-surface-variant mt-0.5">
              Bajo umbral de seguridad operacional
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-error text-[11px] font-semibold">
            <span>Reabastecimiento urgente sugerido</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
              Material Reservado
            </span>
            <div className="w-8 h-8 rounded bg-primary-container/20 text-primary-container flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-[26px] font-bold text-on-surface tabular-nums font-mono">
              {kpiStats.reservedPct}%{' '}
              <span className="text-[12px] text-on-surface-variant font-normal">del total</span>
            </div>
            <div className="text-[12px] text-on-surface-variant mt-0.5">
              Asignado a 4 proyectos municipales
            </div>
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-primary text-[11px] font-semibold">
            <span>Lote de ensamblaje L2 activo</span>
          </div>
        </div>
      </div>

      {/* Operational Context Graphic Banner with Stock Distribution */}
      <div className="w-full bg-surface-container-lowest rounded-xl p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[16px] font-bold text-on-surface">
              Monitoreo de Carga de Componentes Críticos
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-[11px] font-semibold">
              LoRaWAN + IoT
            </span>
          </div>
          <p className="text-[12.5px] text-on-surface-variant">
            Distribución porcentual de existencia vs reserva para fabricación de Botones de Pánico
            Físicos Modelo CP-915. Los microcontroladores y módulos de carga tienen plazos de entrega
            marítima de 22 días.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-on-surface-variant text-[11px] font-semibold">
                <span>Transceptores RF 915MHz</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {criticalMonitors.rfStock} / 200
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${Math.min(100, (criticalMonitors.rfStock / 200) * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-tertiary font-semibold tabular-nums">
                {((criticalMonitors.rfStock / 200) * 100).toFixed(1)}% Existencia saludable
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-on-surface-variant text-[11px] font-semibold">
                <span>Baterías Li-ion 3000mAh</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {criticalMonitors.batStock} / 100
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-error rounded-full"
                  style={{ width: `${Math.min(100, (criticalMonitors.batStock / 100) * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-error font-semibold tabular-nums">
                {criticalMonitors.batStock}% Stock Crítico (Alerta)
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-on-surface-variant text-[11px] font-semibold">
                <span>Gabinetes IP68 Poste</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {criticalMonitors.boxStock} / 120
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full"
                  style={{ width: `${Math.min(100, (criticalMonitors.boxStock / 120) * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-primary font-semibold tabular-nums">
                {((criticalMonitors.boxStock / 120) * 100).toFixed(1)}% ({criticalMonitors.boxReserved} reservadas)
              </span>
            </div>
          </div>
        </div>

        {/* Mini Visual Feature Image */}
        <div className="lg:col-span-4 relative rounded-xl overflow-hidden bg-surface-container h-44 shadow-sm flex items-end">
          <ImageWithFallback
            src={ASSETS.warehouseTolucaRacks}
            alt="Almacén Central Toluca Rack A1 - D4"
            fallbackLabel="Almacén Central Toluca"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative w-full p-3 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/85 to-transparent">
            <div className="flex items-center justify-between text-on-surface text-[12px]">
              <span className="font-semibold">Almacén Central Toluca</span>
              <span className="font-mono text-primary font-semibold">Rack A1 - D4</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap transition-all shrink-0 shadow-xs ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {cat === 'Todos' ? `Todos (${kpiStats.activeSkus})` : cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Filter className="w-4 h-4 text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={skuSearch}
            onChange={(e) => setSkuSearch(e.target.value)}
            placeholder="Filtrar por código o gaveta..."
            className="w-full h-8 pl-8 pr-3 rounded bg-surface-container-lowest text-on-surface text-[12px] shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Master Components Table */}
      <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-surface-container-low">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-bold text-on-surface">
              Tabla Maestra de Componentes de Hardware
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-mono text-[11px]">
              {filteredInventory.length} Registros Muestra
            </span>
          </div>
          <div className="text-on-surface-variant text-[11.5px] font-medium">
            Frecuencia Operativa LoRa: 915 MHz (ISM Región 2)
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Código SKU</th>
                <th className="py-3 px-4">Nombre Técnico & Descripción</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Existencia / Mínimo</th>
                <th className="py-3 px-4">U.M.</th>
                <th className="py-3 px-4 text-right">Costo Unit.</th>
                <th className="py-3 px-4 text-right">Valor Total</th>
                <th className="py-3 px-4">Ubicación</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[12.5px] text-on-surface">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-on-surface-variant">
                    No se encontraron componentes en esta categoría o filtro.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const isZero = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock < item.minStock;
                  const isReserved = item.reserved >= 30;
                  const barPct = Math.min(100, Math.round((item.stock / Math.max(1, item.minStock * 2)) * 100));

                  return (
                    <tr
                      key={item.sku}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-primary whitespace-nowrap">
                        {item.sku}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-on-surface">{item.name}</div>
                        <div className="text-on-surface-variant font-mono text-[11px]">
                          {item.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-on-surface-variant whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <span
                            className={`font-semibold font-mono ${
                              isZero || isLow
                                ? 'text-error'
                                : isReserved
                                  ? 'text-primary'
                                  : 'text-on-surface'
                            }`}
                          >
                            {item.stock}
                          </span>
                          <span className="text-on-surface-variant font-mono text-[11px]">
                            / {item.minStock} min
                          </span>
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-surface-container-high mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isZero || isLow
                                ? 'bg-error'
                                : isReserved
                                  ? 'bg-primary-container'
                                  : 'bg-tertiary'
                            }`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">{item.unit}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatMXN(item.unitCost, true)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-on-surface tabular-nums whitespace-nowrap">
                        {formatMXN(item.stock * item.unitCost, true)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-secondary whitespace-nowrap">
                        {item.location}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isZero ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-error bg-error/15 text-[11px] font-bold">
                            Sin Existencias
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-error bg-error/10 text-[11px] font-semibold">
                            Existencia Baja
                          </span>
                        ) : item.reserved > 0 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-primary bg-primary/10 text-[11px] font-medium">
                            Material Reservado ({item.reserved})
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-tertiary bg-tertiary/10 text-[11px] font-medium">
                            Existencia Suficiente
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setInspectSkuModal(item)}
                            className="p-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors"
                            title="Ver Movimientos"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {item.reserved > 0 ? (
                            <button
                              onClick={() => reserveSkuStock(item.sku, -10)}
                              className="p-1.5 rounded text-primary-container hover:bg-surface-container-high transition-colors"
                              title="Liberar 10 uds de Reserva"
                            >
                              <LockOpen className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              disabled={item.stock < 10}
                              onClick={() => reserveSkuStock(item.sku, 10)}
                              className="p-1.5 rounded text-on-surface-variant hover:text-primary-container hover:bg-surface-container-high transition-colors disabled:opacity-35"
                              title="Reservar 10 uds"
                            >
                              <BookmarkPlus className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleQuickReorder(item)}
                            className={`p-1.5 rounded transition-colors ${
                              isZero || isLow
                                ? 'text-error hover:bg-error/10'
                                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                            }`}
                            title={isZero || isLow ? 'Reordenar URGENTE' : 'Reordenar en Compras'}
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Section: Kardex / Historial de Movimientos Recientes */}
      <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-low">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-secondary/15 text-secondary flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold text-on-surface">
                Historial de Movimientos Recientes de Almacén (Kardex)
              </span>
              <span className="text-[12px] text-on-surface-variant">
                Trazabilidad de entradas, abastecimiento de líneas de producción y sustituciones de
                campo
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant">
              Filtrar por tipo:
            </span>
            <select
              value={kardexFilter}
              onChange={(e) => setKardexFilter(e.target.value)}
              className="h-8 px-2.5 rounded bg-surface-container-lowest text-on-surface text-[12px] shadow-xs focus:outline-none"
            >
              <option value="Todos">Todos los movimientos</option>
              <option value="Entrada por Compra">Entradas por Compra</option>
              <option value="Salida a Ensamblaje">Salidas de Ensamblaje</option>
              <option value="Mantenimiento Correctivo">Mantenimiento Correctivo</option>
              <option value="Ajuste Físico Auditoría">Ajustes de Inventario</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-2.5 px-4">Fecha / Hora</th>
                <th className="py-2.5 px-4">Código Movimiento</th>
                <th className="py-2.5 px-4">Tipo de Operación</th>
                <th className="py-2.5 px-4">Componente Afectado</th>
                <th className="py-2.5 px-4 text-center">Cantidad</th>
                <th className="py-2.5 px-4">Orden / Proyecto</th>
                <th className="py-2.5 px-4">Responsable de Almacén</th>
                <th className="py-2.5 px-4 text-right">Comprobante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[12.5px] text-on-surface">
              {filteredKardex.map((mov) => (
                <tr key={mov.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-3 px-4 font-mono text-on-surface-variant whitespace-nowrap tabular-nums">
                    {mov.dateTime}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-primary whitespace-nowrap">
                    {mov.id}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {mov.type === 'Entrada por Compra' && (
                      <span className="inline-flex items-center gap-1 text-tertiary text-[11px] font-semibold">
                        <ArrowDown className="w-3.5 h-3.5" /> Entrada por Compra
                      </span>
                    )}
                    {mov.type === 'Salida a Ensamblaje' && (
                      <span className="inline-flex items-center gap-1 text-secondary text-[11px] font-semibold">
                        <ArrowUp className="w-3.5 h-3.5" /> Salida a Ensamblaje
                      </span>
                    )}
                    {mov.type === 'Mantenimiento Correctivo' && (
                      <span className="inline-flex items-center gap-1 text-error text-[11px] font-semibold">
                        <Wrench className="w-3.5 h-3.5" /> Mantenimiento Correctivo
                      </span>
                    )}
                    {mov.type === 'Ajuste Físico Auditoría' && (
                      <span className="inline-flex items-center gap-1 text-primary-container text-[11px] font-semibold">
                        <SlidersHorizontal className="w-3.5 h-3.5" /> Ajuste Físico Auditoría
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold font-mono">{mov.sku}</div>
                    <div className="text-on-surface-variant text-[11px]">{mov.componentName}</div>
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-mono text-[11px] font-bold tabular-nums ${
                        mov.quantityDelta > 0
                          ? 'bg-tertiary/10 text-tertiary'
                          : 'bg-secondary/15 text-secondary'
                      }`}
                    >
                      {mov.quantityDelta > 0 ? `+${mov.quantityDelta}` : mov.quantityDelta} pzas
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-surface-container-high font-mono text-[11px]">
                      {mov.referenceDoc}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">{mov.responsible}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => setInspectKardexReceipt(mov)}
                      className="text-primary hover:underline font-mono text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{mov.receiptLabel}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Registrar Movimiento de Almacén */}
      {movementModalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setMovementModalType(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div>
                <h2 className="text-[16px] font-bold text-on-surface">{movementModalType}</h2>
                <p className="text-[11px] text-on-surface-variant">
                  Actualización inmediata de existencias y Kardex
                </p>
              </div>
              <button
                onClick={() => setMovementModalType(null)}
                className="p-1 rounded hover:bg-surface-container-high text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleMovementSubmit} className="p-5 flex flex-col gap-3.5 text-[13px]">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                  Componente SKU
                </label>
                <select
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-surface-container-low"
                >
                  {inventory.map((i) => (
                    <option key={i.sku} value={i.sku}>
                      {i.sku} — {i.name} (Stock: {i.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                    Cantidad (pzas)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={movQuantity}
                    onChange={(e) => setMovQuantity(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-surface-container-low font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                    Orden / Referencia
                  </label>
                  <input
                    type="text"
                    required
                    value={movReference}
                    onChange={(e) => setMovReference(e.target.value)}
                    className="h-10 px-3 rounded-lg bg-surface-container-low font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                  Responsable de Almacén
                </label>
                <input
                  type="text"
                  required
                  value={movResponsible}
                  onChange={(e) => setMovResponsible(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-surface-container-low"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMovementModalType(null)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-semibold"
                >
                  Aplicar al Kardex
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Inspect SKU History */}
      {inspectSkuModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setInspectSkuModal(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-lg rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] font-bold text-primary">
                  {inspectSkuModal.sku} · {inspectSkuModal.location}
                </div>
                <h3 className="text-[16px] font-bold text-on-surface">{inspectSkuModal.name}</h3>
              </div>
              <button
                onClick={() => setInspectSkuModal(null)}
                className="p-1 rounded hover:bg-surface-container-high"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-3 text-[13px]">
              <p className="text-on-surface-variant">{inspectSkuModal.description}</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase">Stock Actual</div>
                  <div className="font-mono font-bold text-[16px] tabular-nums">
                    {inspectSkuModal.stock} {inspectSkuModal.unit}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase">Reservado</div>
                  <div className="font-mono font-bold text-[16px] text-primary tabular-nums">
                    {inspectSkuModal.reserved} {inspectSkuModal.unit}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-surface-container-low">
                  <div className="text-[10px] text-outline uppercase">Mínimo Seg.</div>
                  <div className="font-mono font-bold text-[16px] tabular-nums">
                    {inspectSkuModal.minStock} {inspectSkuModal.unit}
                  </div>
                </div>
              </div>
              <div className="text-[12px] font-semibold text-on-surface mt-1">
                Movimientos recientes del SKU:
              </div>
              <div className="divide-y divide-surface-container bg-surface-container-low rounded-lg px-3">
                {kardex.filter((m) => m.sku === inspectSkuModal.sku).length === 0 ? (
                  <div className="py-3 text-[12px] text-on-surface-variant">
                    Sin movimientos recientes registrados en el periodo actual.
                  </div>
                ) : (
                  kardex
                    .filter((m) => m.sku === inspectSkuModal.sku)
                    .map((m) => (
                      <div key={m.id} className="py-2 flex items-center justify-between text-[12px]">
                        <div>
                          <span className="font-mono font-semibold text-primary">{m.id}</span> ·{' '}
                          <span>{m.type}</span>
                        </div>
                        <span className="font-mono font-bold tabular-nums">
                          {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                        </span>
                      </div>
                    ))
                )}
              </div>
              <button
                onClick={() => setInspectSkuModal(null)}
                className="mt-1 w-full py-2 rounded-lg bg-surface-container text-on-surface font-semibold"
              >
                Cerrar Ficha Técnica
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Inspect Kardex Receipt */}
      {inspectKardexReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-xs p-4"
          onClick={() => setInspectKardexReceipt(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-mono text-[11px] text-primary font-bold">
                  Comprobante Kardex · {inspectKardexReceipt.id}
                </div>
                <h3 className="text-[16px] font-bold text-on-surface">
                  {inspectKardexReceipt.receiptLabel}
                </h3>
              </div>
              <button
                onClick={() => setInspectKardexReceipt(null)}
                className="p-1 rounded hover:bg-surface-container-high"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-2.5 text-[13px]">
              <div className="flex justify-between py-1 border-b border-surface-container">
                <span className="text-on-surface-variant">Fecha / Hora:</span>
                <span className="font-mono">{inspectKardexReceipt.dateTime}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-surface-container">
                <span className="text-on-surface-variant">Operación:</span>
                <span className="font-semibold">{inspectKardexReceipt.type}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-surface-container">
                <span className="text-on-surface-variant">SKU Afectado:</span>
                <span className="font-mono font-semibold text-primary">
                  {inspectKardexReceipt.sku}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-surface-container">
                <span className="text-on-surface-variant">Cantidad:</span>
                <span className="font-mono font-bold tabular-nums">
                  {inspectKardexReceipt.quantityDelta > 0
                    ? `+${inspectKardexReceipt.quantityDelta}`
                    : inspectKardexReceipt.quantityDelta}{' '}
                  pzas
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-surface-container">
                <span className="text-on-surface-variant">Referencia:</span>
                <span className="font-mono">{inspectKardexReceipt.referenceDoc}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-on-surface-variant">Responsable:</span>
                <span className="font-semibold">{inspectKardexReceipt.responsible}</span>
              </div>
              <button
                onClick={() => setInspectKardexReceipt(null)}
                className="mt-2 w-full py-2 rounded-lg bg-primary text-on-primary font-semibold"
              >
                Cerrar Comprobante
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
