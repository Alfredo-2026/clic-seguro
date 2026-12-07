import { LiveLogEntry, LoRaNode } from '../types/clicSeguro';

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportNodesCsv(nodes: LoRaNode[], filename = 'clic_seguro_nodos_lora.csv') {
  const headers = [
    'ID Nodo',
    'Nombre',
    'Sector',
    'Tipo',
    'Estado',
    'Bateria (%)',
    'Voltaje (V)',
    'RSSI (dBm)',
    'SNR (dB)',
    'Saltos',
    'Coordenadas',
    'Altitud (msnm)',
    'Firmware',
    'Ultimo Heartbeat',
  ];

  const rows = nodes.map((n) => [
    n.id,
    n.name,
    n.sector,
    n.roleLabel,
    n.status.toUpperCase(),
    n.batteryPct,
    n.voltageV,
    n.rssiDbm,
    n.snrDb,
    n.hops,
    n.coordinates,
    n.altitudeM,
    n.firmware,
    n.lastSeenTime,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportLogsCsv(logs: LiveLogEntry[], filename = 'clic_seguro_auditoria_24h.csv') {
  const headers = ['ID', 'Hora', 'Categoria', 'Evento', 'Nodo', 'Detalle', 'Parametros'];
  const rows = logs.map((l) => [
    l.id,
    l.time,
    l.category.toUpperCase(),
    l.title,
    l.nodeId,
    l.description,
    `${l.metaLeft} | ${l.metaCenter} | ${l.metaRight}`,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
