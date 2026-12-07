export type NavRoute =
  | 'resumen-erp'
  | 'ventas-y-servicios'
  | 'compras-y-adquisiciones'
  | 'inventario-y-almacenes'
  | 'gestion-de-proveedores'
  | 'costos-y-presupuestos'
  | 'instalaciones-y-proyectos'
  | 'mantenimiento'
  | 'trazabilidad'
  | 'integracion-crm-y-scm'
  | 'reportes-empresariales'
  | 'configuracion-y-administracion'
  | 'monitoreo-lora';

export type SalesStatus =
  | 'Prospecto'
  | 'Cotización'
  | 'Pendiente Aprobación'
  | 'Aprobado'
  | 'En Proceso'
  | 'Finalizado'
  | 'Cancelado';

export type ServiceType =
  | 'Implementación de red de nodos'
  | 'Instalación de botones de emergencia'
  | 'Ampliación de cobertura LoRa'
  | 'Mantenimiento preventivo anual'
  | 'Soporte y monitoreo continuo';

export interface SalesOperation {
  id: string;
  organization: string;
  crmOrgId: string;
  environment: string;
  serviceType: ServiceType;
  serviceCategoryKey: 'red' | 'botones' | 'cobertura' | 'mantenimiento' | 'soporte';
  registrationDate: string;
  deadlineDate: string;
  nodesCount: number;
  estimatedAmount: number;
  status: SalesStatus;
  responsible: string;
  responsibleInitials: string;
  responsibleRole: string;
  notes?: string;
}

export type PurchaseStatus =
  | 'Borrador'
  | 'Pendiente de Aprobación'
  | 'Aprobada'
  | 'Enviada al Proveedor'
  | 'En Tránsito'
  | 'Recibida';

export interface PurchaseOrderItem {
  sku: string;
  name: string;
  technicalDesc: string;
  quantity: number;
  unitCost: number;
  satCode?: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierRfc: string;
  supplierContact?: string;
  supplierAddress?: string;
  requestDate: string;
  estimatedDate: string;
  dateNote?: string;
  componentSummary: string;
  componentSpec: string;
  iconName: 'memory' | 'battery' | 'solar' | 'emergency' | 'electrical' | 'volume';
  quantity: number;
  unitCost: number;
  totalWithTax: number;
  status: PurchaseStatus;
  isDemoFocus?: boolean;
  incoterm: string;
  destination: string;
  scmBatchNote: string;
  items: PurchaseOrderItem[];
  auditLog: { timestamp: string; message: string; level: 'tertiary' | 'primary' }[];
}

export type InventoryCategory =
  | 'Microcontroladores y LoRa'
  | 'Botones y Sensores'
  | 'Energía Solar y Baterías'
  | 'Gabinetes y Protección IP68'
  | 'Cableado y Conectores';

export interface InventoryItem {
  sku: string;
  name: string;
  description: string;
  category: InventoryCategory;
  stock: number;
  minStock: number;
  reserved: number;
  unit: string;
  unitCost: number;
  location: string;
}

export type KardexType =
  | 'Entrada por Compra'
  | 'Salida a Ensamblaje'
  | 'Mantenimiento Correctivo'
  | 'Ajuste Físico Auditoría';

export interface KardexMovement {
  id: string;
  dateTime: string;
  type: KardexType;
  sku: string;
  componentName: string;
  quantityDelta: number;
  referenceDoc: string;
  responsible: string;
  receiptLabel: string;
}

export interface Supplier {
  id: string;
  name: string;
  rfc: string;
  category: string;
  city: string;
  contactName: string;
  email: string;
  phone: string;
  complianceRate: number;
  leadTimeDays: number;
  totalOrders: number;
  isoCertified: boolean;
  activeContract: boolean;
}

export interface FieldProject {
  id: string;
  name: string;
  location: string;
  nodesCount: number;
  frequency: string;
  status: 'En Línea' | 'Gateway Maestro' | 'Revisión Preventiva';
  statusDetail: string;
  lastMaintenance: string;
  batteryOrTrafficLabel: string;
  batteryOrTrafficValue: string;
  badgeText: string;
  imageUrl: string;
  snrDb: string;
  rssiDbm: string;
  uptimePercent: number;
  clientOrg: string;
}

export interface MaintenanceTicket {
  id: string;
  nodeId: string;
  projectName: string;
  type: 'Correctivo' | 'Preventivo';
  priority: 'Alta' | 'Media' | 'Baja';
  status: 'Pendiente' | 'En Ruta' | 'Concluido';
  assignedBrigade: string;
  scheduledDate: string;
  summary: string;
  snrDb: string;
}

export interface TraceabilityEvent {
  id: string;
  category: 'Compra' | 'Servicio' | 'Almacén' | 'Mantenimiento';
  title: string;
  referenceId: string;
  timestamp: string;
  description: string;
  badgeText: string;
  metaText: string;
  accent: 'primary' | 'tertiary' | 'secondary' | 'primary-container';
}

export interface CrmScmLink {
  id: string;
  system: 'CRM' | 'SCM';
  entityName: string;
  stageOrDetail: string;
  metricValue: string;
  healthy: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  severity: 'error' | 'warning' | 'info';
  targetRoute: NavRoute;
  read: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
