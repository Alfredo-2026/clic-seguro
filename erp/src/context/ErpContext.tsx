import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CRM_SCM_LINKS,
  INITIAL_FIELD_PROJECTS,
  INITIAL_INVENTORY,
  INITIAL_KARDEX,
  INITIAL_MAINTENANCE_TICKETS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_SALES_OPERATIONS,
  INITIAL_SUPPLIERS,
  INITIAL_TRACEABILITY,
} from '../data/seedData';
import type {
  CrmScmLink,
  FieldProject,
  InventoryItem,
  KardexMovement,
  KardexType,
  MaintenanceTicket,
  NavRoute,
  NotificationItem,
  PurchaseOrder,
  PurchaseStatus,
  SalesOperation,
  SalesStatus,
  Supplier,
  ToastMessage,
  TraceabilityEvent,
} from '../types/erp';

type PendingUiAction = 'open-sales-drawer' | 'open-purchase-modal' | 'open-stock-entry' | null;

interface ErpState {
  salesOperations: SalesOperation[];
  purchaseOrders: PurchaseOrder[];
  inventory: InventoryItem[];
  kardex: KardexMovement[];
  suppliers: Supplier[];
  fieldProjects: FieldProject[];
  maintenanceTickets: MaintenanceTicket[];
  traceability: TraceabilityEvent[];
  crmScmLinks: CrmScmLink[];
  notifications: NotificationItem[];
}

const STORAGE_KEY = 'clic_seguro_erp_state_v1';

function loadInitialState(): ErpState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ErpState>;
      if (parsed.salesOperations && parsed.purchaseOrders && parsed.inventory) {
        return {
          salesOperations: parsed.salesOperations,
          purchaseOrders: parsed.purchaseOrders,
          inventory: parsed.inventory,
          kardex: parsed.kardex ?? INITIAL_KARDEX,
          suppliers: parsed.suppliers ?? INITIAL_SUPPLIERS,
          fieldProjects: parsed.fieldProjects ?? INITIAL_FIELD_PROJECTS,
          maintenanceTickets: parsed.maintenanceTickets ?? INITIAL_MAINTENANCE_TICKETS,
          traceability: parsed.traceability ?? INITIAL_TRACEABILITY,
          crmScmLinks: parsed.crmScmLinks ?? INITIAL_CRM_SCM_LINKS,
          notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    salesOperations: INITIAL_SALES_OPERATIONS,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    inventory: INITIAL_INVENTORY,
    kardex: INITIAL_KARDEX,
    suppliers: INITIAL_SUPPLIERS,
    fieldProjects: INITIAL_FIELD_PROJECTS,
    maintenanceTickets: INITIAL_MAINTENANCE_TICKETS,
    traceability: INITIAL_TRACEABILITY,
    crmScmLinks: INITIAL_CRM_SCM_LINKS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

interface ErpContextValue extends ErpState {
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  fiscalPeriod: string;
  setFiscalPeriod: (period: string) => void;
  pendingAction: PendingUiAction;
  setPendingAction: (action: PendingUiAction) => void;
  lastSyncLabel: string;
  isSyncing: boolean;
  triggerSync: () => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  addSalesOperation: (op: Omit<SalesOperation, 'id' | 'registrationDate'>) => SalesOperation;
  updateSalesOperation: (id: string, updates: Partial<SalesOperation>) => void;
  updateSalesStatus: (id: string, status: SalesStatus) => void;
  addPurchaseOrder: (po: {
    supplierId: string;
    sku: string;
    quantity: number;
    unitCost: number;
    estimatedDate: string;
    scmBatchNote: string;
    status?: PurchaseStatus;
  }) => PurchaseOrder;
  approvePurchaseOrder: (id: string) => void;
  receivePurchaseOrder: (id: string) => void;
  deleteDraftPurchaseOrder: (id: string) => void;
  recordStockMovement: (params: {
    sku: string;
    type: KardexType;
    quantity: number;
    referenceDoc: string;
    responsible: string;
    receiptLabel: string;
  }) => void;
  reserveSkuStock: (sku: string, delta: number) => void;
  addMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceTicket['status']) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ErpState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('resumen-erp');
  const [fiscalPeriod, setFiscalPeriod] = useState<string>('Ejercicio 2025 (Demo)');
  const [pendingAction, setPendingAction] = useState<PendingUiAction>(null);
  const [lastSyncLabel, setLastSyncLabel] = useState<string>('hace 4 minutos');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const triggerSync = useCallback(() => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSyncLabel('hace unos segundos');
      pushToast('Sincronización CRM & SCM completada', '5 redes LoRaWAN y 4 almacenes actualizados.');
    }, 650);
  }, [pushToast]);

  const addSalesOperation = useCallback(
    (op: Omit<SalesOperation, 'id' | 'registrationDate'>): SalesOperation => {
      const nextNum = 89 + state.salesOperations.length;
      const newOp: SalesOperation = {
        ...op,
        id: `OP-2025-${String(nextNum).padStart(3, '0')}`,
        registrationDate: '20 Mar 2025',
      };
      const newEvent: TraceabilityEvent = {
        id: `EVT-${Date.now()}`,
        category: 'Servicio',
        title: 'Nueva Operación Comercial Registrada',
        referenceId: newOp.id,
        timestamp: 'Ahora mismo',
        description: `Registro administrativo para ${newOp.organization} (${newOp.serviceType}, ${newOp.nodesCount} nodos LoRa).`,
        badgeText: `${newOp.nodesCount} Nodos Comprometidos`,
        metaText: `Cliente: ${newOp.crmOrgId}`,
        accent: 'tertiary',
      };
      setState((prev) => ({
        ...prev,
        salesOperations: [newOp, ...prev.salesOperations],
        traceability: [newEvent, ...prev.traceability],
      }));
      pushToast(
        'Operación comercial registrada',
        `${newOp.id} sincronizada con CRM (${newOp.crmOrgId}) y pre-reservada en SCM.`
      );
      return newOp;
    },
    [state.salesOperations.length, pushToast]
  );

  const updateSalesOperation = useCallback(
    (id: string, updates: Partial<SalesOperation>) => {
      setState((prev) => ({
        ...prev,
        salesOperations: prev.salesOperations.map((op) =>
          op.id === id ? { ...op, ...updates } : op
        ),
      }));
      pushToast('Operación actualizada', `Cambios guardados en ${id}.`);
    },
    [pushToast]
  );

  const updateSalesStatus = useCallback(
    (id: string, status: SalesStatus) => {
      setState((prev) => {
        const target = prev.salesOperations.find((o) => o.id === id);
        const event: TraceabilityEvent | null = target
          ? {
              id: `EVT-${Date.now()}`,
              category: 'Servicio',
              title: `Estado Actualizado: ${status}`,
              referenceId: id,
              timestamp: 'Ahora mismo',
              description: `La operación de ${target.organization} pasó a estado ${status}.`,
              badgeText: `${target.nodesCount} Nodos LoRa`,
              metaText: target.crmOrgId,
              accent: 'tertiary',
            }
          : null;
        return {
          ...prev,
          salesOperations: prev.salesOperations.map((op) =>
            op.id === id ? { ...op, status } : op
          ),
          traceability: event ? [event, ...prev.traceability] : prev.traceability,
        };
      });
      pushToast(`Operación ${id}`, `Estado actualizado a "${status}".`);
    },
    [pushToast]
  );

  const addPurchaseOrder = useCallback(
    (params: {
      supplierId: string;
      sku: string;
      quantity: number;
      unitCost: number;
      estimatedDate: string;
      scmBatchNote: string;
      status?: PurchaseStatus;
    }): PurchaseOrder => {
      const supplier = state.suppliers.find((s) => s.id === params.supplierId) ?? state.suppliers[0];
      const item = state.inventory.find((i) => i.sku === params.sku) ?? state.inventory[0];
      const nextNum = state.purchaseOrders.length + 1;
      const subtotal = params.quantity * params.unitCost;
      const totalWithTax = Math.round(subtotal * 1.16 * 100) / 100;
      const newPo: PurchaseOrder = {
        id: `OC-${String(nextNum).padStart(4, '0')}`,
        supplierId: supplier.id,
        supplierName: supplier.name,
        supplierRfc: supplier.rfc,
        supplierContact: `${supplier.contactName} (${supplier.email})`,
        supplierAddress: supplier.city,
        requestDate: '20 Mar 2025',
        estimatedDate: `Est: ${params.estimatedDate}`,
        componentSummary: `${params.quantity}x ${item.name.split(' ').slice(0, 4).join(' ')}`,
        componentSpec: item.description,
        iconName: item.category.includes('Microcontroladores')
          ? 'memory'
          : item.category.includes('Energía')
            ? 'battery'
            : 'emergency',
        quantity: params.quantity,
        unitCost: params.unitCost,
        totalWithTax,
        status: params.status ?? 'Pendiente de Aprobación',
        incoterm: 'DDP (Entrega con Derechos Pagados)',
        destination: `Almacén Central Clic Seguro (${item.location})`,
        scmBatchNote: params.scmBatchNote || 'Reabastecimiento programado SCM',
        items: [
          {
            sku: item.sku,
            name: item.name,
            technicalDesc: item.description,
            quantity: params.quantity,
            unitCost: params.unitCost,
            satCode: '43201404',
          },
        ],
        auditLog: [
          {
            timestamp: '20 Mar 2025 10:15',
            message: 'Orden generada desde Compras y Adquisiciones ERP',
            level: 'primary',
          },
        ],
      };

      const newEvt: TraceabilityEvent = {
        id: `EVT-${Date.now()}`,
        category: 'Compra',
        title: 'Orden de Compra Generada',
        referenceId: newPo.id,
        timestamp: 'Ahora mismo',
        description: `Solicitud de ${params.quantity} unidades de ${item.name} con ${supplier.name}.`,
        badgeText: `Proveedor: ${supplier.name}`,
        metaText: `$${totalWithTax.toLocaleString('es-MX')} MXN`,
        accent: 'primary',
      };

      setState((prev) => ({
        ...prev,
        purchaseOrders: [newPo, ...prev.purchaseOrders],
        traceability: [newEvt, ...prev.traceability],
      }));
      pushToast(`Orden ${newPo.id} creada`, `${params.quantity}x ${item.sku} registrada en SCM.`);
      return newPo;
    },
    [state.suppliers, state.inventory, state.purchaseOrders.length, pushToast]
  );

  const approvePurchaseOrder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.id === id
            ? {
                ...po,
                status: 'Aprobada',
                estimatedDate:
                  po.estimatedDate === 'Pendiente Firma' ? 'Est: 26 Mar 2025' : po.estimatedDate,
                auditLog: [
                  ...po.auditLog,
                  {
                    timestamp: '20 Mar 2025 11:05',
                    message: 'Aprobación presupuestal confirmada por Dirección Operaciones & ERP',
                    level: 'tertiary',
                  },
                ],
              }
            : po
        ),
      }));
      pushToast(`Orden ${id} aprobada`, 'Presupuesto validado y listo para despacho a proveedor.');
    },
    [pushToast]
  );

  const receivePurchaseOrder = useCallback(
    (id: string) => {
      setState((prev) => {
        const po = prev.purchaseOrders.find((p) => p.id === id);
        if (!po || po.status === 'Recibida') return prev;
        const primaryItem = po.items[0];
        const nextKardexNum = prev.kardex.length + 1;
        const newMovement: KardexMovement = {
          id: `INV-${String(nextKardexNum).padStart(4, '0')}`,
          dateTime: '20/03/2025 12:30',
          type: 'Entrada por Compra',
          sku: primaryItem ? primaryItem.sku : 'COMP-LORA-01',
          componentName: primaryItem ? primaryItem.name : po.componentSummary,
          quantityDelta: po.quantity,
          referenceDoc: po.id,
          responsible: 'Ing. Alejandro Morales',
          receiptLabel: `Recepción #QA-${id}`,
        };

        const updatedInventory = prev.inventory.map((inv) =>
          primaryItem && inv.sku === primaryItem.sku
            ? { ...inv, stock: inv.stock + po.quantity }
            : inv
        );

        const newEvt: TraceabilityEvent = {
          id: `EVT-${Date.now()}`,
          category: 'Compra',
          title: 'Compra Recibida en Almacén',
          referenceId: po.id,
          timestamp: 'Ahora mismo',
          description: `Ingreso físico validado de ${po.componentSummary} (${po.quantity} uds) al Almacén Central.`,
          badgeText: `Proveedor: ${po.supplierName}`,
          metaText: `$${po.totalWithTax.toLocaleString('es-MX')} MXN`,
          accent: 'primary',
        };

        return {
          ...prev,
          purchaseOrders: prev.purchaseOrders.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: 'Recibida',
                  estimatedDate: 'Recibido Hoy',
                  auditLog: [
                    ...p.auditLog,
                    {
                      timestamp: '20 Mar 2025 12:30',
                      message: `Recepción QA completada e ingresada en Kardex (${newMovement.id})`,
                      level: 'tertiary',
                    },
                  ],
                }
              : p
          ),
          inventory: updatedInventory,
          kardex: [newMovement, ...prev.kardex],
          traceability: [newEvt, ...prev.traceability],
        };
      });
      pushToast(
        `Recepción de ${id} registrada`,
        'Existencias incrementadas en Almacén Central y Kardex actualizado.'
      );
    },
    [pushToast]
  );

  const deleteDraftPurchaseOrder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        purchaseOrders: prev.purchaseOrders.filter((po) => po.id !== id),
      }));
      pushToast(`Borrador ${id} eliminado`, 'Registro removido de la cola de adquisiciones.', 'info');
    },
    [pushToast]
  );

  const recordStockMovement = useCallback(
    (params: {
      sku: string;
      type: KardexType;
      quantity: number;
      referenceDoc: string;
      responsible: string;
      receiptLabel: string;
    }) => {
      const isOut =
        params.type === 'Salida a Ensamblaje' || params.type === 'Mantenimiento Correctivo';
      const delta = isOut ? -Math.abs(params.quantity) : params.quantity;

      setState((prev) => {
        const target = prev.inventory.find((i) => i.sku === params.sku);
        if (!target) return prev;
        const nextStock = Math.max(0, target.stock + delta);
        const nextKardexId = `INV-${String(prev.kardex.length + 1).padStart(4, '0')}`;
        const newMovement: KardexMovement = {
          id: nextKardexId,
          dateTime: '20/03/2025 13:15',
          type: params.type,
          sku: target.sku,
          componentName: target.name,
          quantityDelta: delta,
          referenceDoc: params.referenceDoc || 'MOV-ERP-2025',
          responsible: params.responsible || 'Ing. Alejandro Morales',
          receiptLabel: params.receiptLabel || `Folio #${nextKardexId}`,
        };
        const newEvt: TraceabilityEvent = {
          id: `EVT-${Date.now()}`,
          category: 'Almacén',
          title: params.type,
          referenceId: nextKardexId,
          timestamp: 'Ahora mismo',
          description: `${delta > 0 ? 'Ingreso' : 'Salida'} de ${Math.abs(delta)} pzas de ${target.name} (${target.sku}).`,
          badgeText: `Resp: ${newMovement.responsible}`,
          metaText: target.location,
          accent: 'secondary',
        };
        return {
          ...prev,
          inventory: prev.inventory.map((i) =>
            i.sku === params.sku ? { ...i, stock: nextStock } : i
          ),
          kardex: [newMovement, ...prev.kardex],
          traceability: [newEvt, ...prev.traceability],
        };
      });
      pushToast('Movimiento Kardex registrado', `${params.sku} actualizado en Almacén Central.`);
    },
    [pushToast]
  );

  const reserveSkuStock = useCallback(
    (sku: string, delta: number) => {
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) => {
          if (item.sku !== sku) return item;
          const nextReserved = Math.max(0, Math.min(item.stock, item.reserved + delta));
          return { ...item, reserved: nextReserved };
        }),
      }));
      pushToast(
        delta > 0 ? 'Material reservado en SCM' : 'Reserva liberada',
        `Asignación de ${sku} actualizada.`
      );
    },
    [pushToast]
  );

  const addMaintenanceTicket = useCallback(
    (ticket: Omit<MaintenanceTicket, 'id'>) => {
      const nextId = `MAN-${String(state.maintenanceTickets.length + 1).padStart(4, '0')}`;
      setState((prev) => ({
        ...prev,
        maintenanceTickets: [{ ...ticket, id: nextId }, ...prev.maintenanceTickets],
      }));
      pushToast(`Ticket ${nextId} programado`, `Brigada asignada para ${ticket.projectName}.`);
    },
    [state.maintenanceTickets.length, pushToast]
  );

  const updateMaintenanceStatus = useCallback(
    (id: string, status: MaintenanceTicket['status']) => {
      setState((prev) => ({
        ...prev,
        maintenanceTickets: prev.maintenanceTickets.map((t) =>
          t.id === id ? { ...t, status } : t
        ),
      }));
      pushToast(`Ticket ${id} actualizado`, `Estado de brigada: ${status}.`);
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      salesOperations: INITIAL_SALES_OPERATIONS,
      purchaseOrders: INITIAL_PURCHASE_ORDERS,
      inventory: INITIAL_INVENTORY,
      kardex: INITIAL_KARDEX,
      suppliers: INITIAL_SUPPLIERS,
      fieldProjects: INITIAL_FIELD_PROJECTS,
      maintenanceTickets: INITIAL_MAINTENANCE_TICKETS,
      traceability: INITIAL_TRACEABILITY,
      crmScmLinks: INITIAL_CRM_SCM_LINKS,
      notifications: INITIAL_NOTIFICATIONS,
    });
    pushToast('Datos demo restaurados', 'Todos los módulos volvieron al estado inicial del ejercicio 2025.', 'info');
  }, [pushToast]);

  return (
    <ErpContext.Provider
      value={{
        ...state,
        activeRoute,
        setActiveRoute,
        fiscalPeriod,
        setFiscalPeriod,
        pendingAction,
        setPendingAction,
        lastSyncLabel,
        isSyncing,
        triggerSync,
        toasts,
        pushToast,
        dismissToast,
        addSalesOperation,
        updateSalesOperation,
        updateSalesStatus,
        addPurchaseOrder,
        approvePurchaseOrder,
        receivePurchaseOrder,
        deleteDraftPurchaseOrder,
        recordStockMovement,
        reserveSkuStock,
        addMaintenanceTicket,
        updateMaintenanceStatus,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp debe usarse dentro de ErpProvider');
  return ctx;
}
