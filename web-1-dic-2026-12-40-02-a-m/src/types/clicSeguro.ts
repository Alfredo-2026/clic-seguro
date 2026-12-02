export type NavRoute =
  | 'inicio-dashboard'
  | 'monitoreo-de-nodos'
  | 'mapa-de-cobertura'
  | 'alertas-de-emergencia'
  | 'gestion-de-emergencias'
  | 'historial-de-eventos'
  | 'usuarios-y-operadores'
  | 'reportes-y-estadisticas'
  | 'configuracion-del-sistema';

export type NodeStatus =
  | 'sos'
  | 'activos'
  | 'bateria-baja'
  | 'sin-comunicacion'
  | 'pruebas';

export type NodeCategory = 'emisores' | 'repetidores';

export interface LoRaPacketLog {
  timestamp: string;
  direction: 'uplink' | 'downlink';
  message: string;
}

export interface LoRaNode {
  id: string;
  name: string;
  sector: string;
  coordinates: string;
  dmsCoordinates: string;
  altitudeM: number;
  hardware: string;
  type: NodeCategory;
  roleLabel: string;
  status: NodeStatus;
  batteryPct: number;
  voltageV: number;
  solarCharging: boolean;
  rssiDbm: number;
  snrDb: number;
  hops: number;
  linkQualityLabel: string;
  lastSeenRelative: string;
  lastSeenTime: string;
  temperatureC: number;
  humidityPct: number;
  packetsTxRx: number;
  firmware: string;
  macAddress: string;
  installedDate: string;
  technician: string;
  nextMaintenance: string;
  mapX: number; // Percentage 0-100 on tactical SVG map (1440x900 viewBox)
  mapY: number; // Percentage 0-100 on tactical SVG map
  packetLogs: LoRaPacketLog[];
}

export interface LiveLogEntry {
  id: string;
  time: string;
  category: 'sos' | 'telemetria' | 'bateria' | 'gateway' | 'comando';
  title: string;
  nodeId: string;
  description: string;
  metaLeft: string;
  metaCenter: string;
  metaRight: string;
}

export interface IncidentActionLog {
  id: string;
  time: string;
  author: string;
  description: string;
  isUrgent?: boolean;
}

export interface ActiveIncident {
  id: string;
  alertCode: string;
  nodeId: string;
  nodeName: string;
  sector: string;
  coordinates: string;
  triggeredAt: string;
  elapsedSeconds: number;
  currentStep: 1 | 2 | 3 | 4 | 5;
  priority: string;
  statusLabel: string;
  strobeActive: boolean;
  sirenActive: boolean;
  vhfTransmitted: boolean;
  brigadeName: string;
  brigadeMembers: string;
  brigadeVehicle: string;
  brigadeChannel: string;
  lastRadioContact: string;
  etaMinutes: number;
  actionLogs: IncidentActionLog[];
  closed: boolean;
}

export interface OperatorUser {
  id: string;
  name: string;
  role: string;
  shift: string;
  channel: string;
  status: 'En Turno' | 'En Terreno' | 'Disponible' | 'Descanso';
  sector: string;
  phoneExt: string;
}

export interface SystemConfig {
  frequencyMhz: string;
  spreadingFactor: string;
  bandwidthKhz: string;
  txPowerDbm: number;
  rssiWarningThreshold: number;
  rssiCriticalThreshold: number;
  batteryWarningPct: number;
  heartbeatTimeoutMin: number;
  autoSirenOnSos: boolean;
  strobeDurationSec: number;
}
