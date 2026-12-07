export type AppWorkspace = 'ops' | 'crm';

export type OpsRoute =
  | 'dashboard-principal'
  | 'monitoreo-de-nodos'
  | 'mapa-de-cobertura'
  | 'alertas-de-emergencia'
  | 'gestion-de-incidentes'
  | 'historial-de-eventos'
  | 'usuarios-y-operadores'
  | 'configuracion-del-sistema';

export type CrmRoute =
  | 'resumen-crm'
  | 'clientes-y-organizaciones'
  | 'contactos-y-usuarios'
  | 'seguimiento-de-incidencias'
  | 'solicitudes-y-atencion'
  | 'comunicaciones-e-historial'
  | 'satisfaccion-y-feedback'
  | 'soporte-postimplementacion'
  | 'fidelizacion-y-continuidad'
  | 'reportes-y-analisis-crm';

export type NodeStatus = 'Activo' | 'Batería Crítica' | 'Desconectado' | 'Alerta SOS';
export type NodeType = 'SOS Pulsador' | 'Repetidor Mesh' | 'Gateway Central';

export interface LoRaNode {
  id: string;
  mac: string;
  type: NodeType;
  location: string;
  kmMarker: string;
  coords: string;
  gpsLabel: string;
  altitude: string;
  zone: 'norte' | 'central' | 'sur';
  status: NodeStatus;
  batteryPct: number;
  voltage: string;
  solarWatts: string;
  cpuTemp: string;
  rssi: number;
  snr: string;
  signalQuality: 'Excelente' | 'Moderada' | 'Débil' | 'Silente';
  lastEcho: string;
  hops: number;
  mapX: number;
  mapY: number;
  batteryHistory: number[];
  syslog: { time: string; level: 'info' | 'warn' | 'error' | 'tx'; msg: string }[];
}

export interface LoRaPacketLog {
  id: string;
  time: string;
  relativeTime: string;
  nodeId: string;
  location: string;
  packetType: 'PÁNICO SOS' | 'HEARTBEAT' | 'REPORTE TELEMETRÍA' | 'MESH_ROUTING_ACK';
  payload: string;
  rssi: number;
  snr: string;
  bars: number;
  statusLabel: string;
  severity: 'critical' | 'normal' | 'warning';
}

export interface EmergencyAlert {
  id: string;
  incidentId: string;
  title: string;
  nodeId: string;
  nodeHardware: string;
  nodePost: string;
  location: string;
  coords: string;
  altitude: string;
  triggeredAt: string;
  relativeTime: string;
  priority: 'ALTA PRIORIDAD (Nivel 1)' | 'MEDIA PRIORIDAD (Nivel 2)';
  operator: string;
  slaStatus: string;
  slaMinutes: string;
  currentPhase: number;
  meshPath: string[];
  hopsCount: number;
  rssi: string;
  snr: string;
  status: 'Activa' | 'En Despacho' | 'Archivada';
  escalatedTo911: boolean;
}

export interface DispatchTimelineEntry {
  id: string;
  time: string;
  tag: string;
  title: string;
  detail: string;
  variant: 'error' | 'secondary' | 'tertiary' | 'active';
}

export interface ClientOrganization {
  id: string;
  code: string;
  initials: string;
  name: string;
  type:
    | 'Parque Natural (Público)'
    | 'Reserva Ecológica'
    | 'Zona Costera / Playa'
    | 'Empresa Privada / Recreación'
    | 'Institución Pública';
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  nodesCount: number;
  gatewayLabel: string;
  location: string;
  status: 'Activo' | 'En Implementación' | 'Seguimiento Pend.' | 'Prospección' | 'Pausado';
  csat: number;
  accountOwner: string;
  lastVisit: string;
  lastVisitBy: string;
  slaTier: string;
  slaExpiry: string;
  openIncidentCode?: string;
  openIncidentPriority?: string;
  openIncidentDesc?: string;
  recentLogs: { icon: string; text: string; date: string }[];
  rssiSample: string;
  meshHopsSample: number;
}

export interface ServiceTicket {
  id: string;
  title: string;
  createdAt: string;
  timestampShort: string;
  orgId: string;
  orgName: string;
  orgSector: string;
  reportedBy: string;
  reportedRole: string;
  assignedTech: string;
  techLevel: string;
  channel: string;
  channelFolio: string;
  priority: 'Crítica' | 'Alta' | 'Media' | 'Baja';
  status: 'Nueva' | 'En Proceso' | 'En Espera' | 'Resuelta' | 'Cerrada';
  affectedNodeId?: string;
  solutionSummary: string;
  gpsPoint: string;
  vehicleAssigned: string;
  logs: {
    time: string;
    badge: string;
    text: string;
    variant: 'neutral' | 'secondary';
  }[];
}

export interface FeedbackEntry {
  id: string;
  orgName: string;
  author: string;
  stars: number;
  sentiment: 'Positivo' | 'Sugerencia' | 'Oportunidad';
  quote: string;
  channel: string;
  timeAgo: string;
}

export interface PreventiveSchedule {
  id: string;
  orgName: string;
  hardwareSummary: string;
  icon: string;
  implementedAt: string;
  nextReview: string;
  dueNote: string;
  status: 'Óptimo' | 'Atención Preventiva' | 'Al día';
}

export interface FieldVisitRecord {
  id: string;
  date: string;
  title: string;
  description: string;
  engineer: string;
  validation: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'critical' | 'warning' | 'info';
  read: boolean;
}
