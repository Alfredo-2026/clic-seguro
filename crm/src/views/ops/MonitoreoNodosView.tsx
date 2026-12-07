import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DESIGN_ASSETS } from '../../data/clicSeguroData';
import { LoRaNode } from '../../types';
import { ResilientImage } from '../../components/ui/ResilientImage';

type NodeFilterChip = 'all' | 'emitter' | 'repeater' | 'low_batt' | 'offline';

export const MonitoreoNodosView: React.FC = () => {
  const {
    nodes,
    selectedNodeId,
    setSelectedNodeId,
    addNode,
    appendNodeSyslog,
    updateNode,
    showToast,
    downloadCsv,
  } = useApp();

  const [chip, setChip] = useState<NodeFilterChip>('all');
  const [search, setSearch] = useState('');
  const [zone, setZone] = useState<'all' | 'norte' | 'central' | 'sur'>('all');
  const [page, setPage] = useState(1);
  const [pairModalOpen, setPairModalOpen] = useState(false);

  // Pair form state
  const [newId, setNewId] = useState('CS-049');
  const [newMac, setNewMac] = useState('24:6F:28:A9:49');
  const [newType, setNewType] = useState<'SOS Pulsador' | 'Repetidor Mesh'>('SOS Pulsador');
  const [newLocation, setNewLocation] = useState('');

  const filteredNodes = nodes.filter((n) => {
    if (chip === 'emitter' && n.type !== 'SOS Pulsador') return false;
    if (chip === 'repeater' && n.type !== 'Repetidor Mesh') return false;
    if (chip === 'low_batt' && !(n.batteryPct > 0 && n.batteryPct < 25)) return false;
    if (chip === 'offline' && n.status !== 'Desconectado') return false;
    if (zone !== 'all' && n.zone !== zone) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        n.id.toLowerCase().includes(q) ||
        n.mac.toLowerCase().includes(q) ||
        n.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const focusedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[2] || nodes[0];

  const handleExportCsv = () => {
    downloadCsv(
      'telemetria_nodos_lora.csv',
      ['ID', 'MAC', 'Tipo', 'Ubicación', 'Estado', 'Batería %', 'Voltaje', 'RSSI', 'SNR', 'Último Eco'],
      filteredNodes.map((n) => [
        n.id,
        n.mac,
        n.type,
        n.location,
        n.status,
        n.batteryPct,
        n.voltage,
        `${n.rssi} dBm`,
        n.snr,
        n.lastEcho,
      ])
    );
  };

  const handlePairDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId.trim() || !newLocation.trim()) return;
    const created: LoRaNode = {
      id: newId.trim().toUpperCase(),
      mac: newMac.trim().toUpperCase(),
      type: newType,
      location: newLocation.trim(),
      kmMarker: 'Km 3.5 (-33.41, -70.57)',
      coords: '04°38\'15.0"N, 74°04\'10.0"W',
      gpsLabel: newLocation.trim(),
      altitude: '2,250 msnm',
      zone: 'norte',
      status: 'Activo',
      batteryPct: 100,
      voltage: '4.20V',
      solarWatts: '8.8W',
      cpuTemp: '27.5 °C',
      rssi: -74,
      snr: '+9.8 dB',
      signalQuality: 'Excelente',
      lastEcho: 'Recién emparejado',
      hops: 1,
      mapX: 460,
      mapY: 340,
      batteryHistory: [98, 99, 99, 100, 100, 100],
      syslog: [
        {
          time: new Date().toTimeString().slice(0, 8),
          level: 'info',
          msg: `PAIR_OK: Dispositivo ${newId.trim().toUpperCase()} sincronizado en 915.0 MHz`,
        },
      ],
    };
    addNode(created);
    setSelectedNodeId(created.id);
    setPairModalOpen(false);
    setNewLocation('');
    showToast('add_circle', `Nodo ${created.id} emparejado a la malla LoRa.`);
  };

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* Top Operational Banner */}
      <div className="w-full flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 bg-surface-container-lowest p-5 lg:p-6 rounded-xl shadow-sm border border-outline-variant/15">
        <div className="flex flex-col space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-mono text-[11px] font-semibold uppercase tracking-wider">
              Flota Activa
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-tertiary-container"></span>
              Gateway Sincronizado (915.00 MHz)
            </span>
          </div>
          <h1 className="text-[24px] text-on-surface font-semibold tracking-tight">
            Supervisión y Telemetría de Nodos ESP32
          </h1>
          <p className="text-[12px] text-on-surface-variant">
            Diagnóstico de señal de campo, estado de celdas LiPo, y topología de salto mesh en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors text-[13px] font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant">
              download
            </span>
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              appendNodeSyslog(
                focusedNode.id,
                'tx',
                `DIAG_REQ: Barrido RF ejecutado · RSSI=${focusedNode.rssi}dBm SNR=${focusedNode.snr}`
              );
              showToast('vital_signs', `Diagnóstico de red ejecutado sobre ${focusedNode.id}.`);
            }}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors text-[13px] font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-secondary">vital_signs</span>
            <span>Diagnóstico Red</span>
          </button>
          <button
            type="button"
            onClick={() => setPairModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded bg-secondary text-on-secondary hover:bg-primary-container transition-colors text-[13px] font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>Emparejar Dispositivo</span>
          </button>
        </div>
      </div>

      {/* Key Network Telemetry Strip (4 cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">Nodos Registrados</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">memory</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] leading-none text-on-surface font-semibold tracking-tight tabular-nums">
              {40 + nodes.length}
            </span>
            <span className="font-mono text-[11px] text-tertiary-container font-semibold">
              100% Cobertura
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-secondary h-full rounded-full w-full" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Enlaces RSSI Óptimos
            </span>
            <span className="material-symbols-outlined text-[20px] text-tertiary-container">
              cell_tower
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] leading-none text-on-surface font-semibold tracking-tight tabular-nums">
              42
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
              / 48 nodos
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-tertiary-fixed-dim h-full rounded-full w-[87.5%]" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Alerta Batería &lt; 20%
            </span>
            <span className="material-symbols-outlined text-[20px] text-error">battery_alert</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] leading-none text-error font-semibold tracking-tight tabular-nums">
              04
            </span>
            <span className="font-mono text-[11px] text-error font-semibold">Solar Degradado</span>
          </div>
          <div className="mt-2 w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-error h-full rounded-full w-[8%]" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Paquetes Perdidos
            </span>
            <span className="material-symbols-outlined text-[20px] text-secondary">analytics</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[32px] leading-none text-on-surface font-semibold tracking-tight tabular-nums">
              0.14%
            </span>
            <span className="font-mono text-[11px] text-tertiary-container">SNR Prom: +7.2 dB</span>
          </div>
          <div className="mt-2 w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-secondary h-full rounded-full w-[98%]" />
          </div>
        </div>
      </div>

      {/* Filtration Bar */}
      <div className="w-full bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 border border-outline-variant/15">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          {[
            { id: 'all', label: 'Todos (48)', icon: '' },
            { id: 'emitter', label: 'Emisores SOS (32)', icon: 'radio_button_checked' },
            { id: 'repeater', label: 'Repetidores Mesh (16)', icon: 'hub' },
            { id: 'low_batt', label: 'Batería < 20% (4)', icon: 'battery_alert', tone: 'error' },
            { id: 'offline', label: 'Sin Señal > 2h (2)', icon: 'signal_disconnected' },
          ].map((item) => {
            const active = chip === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setChip(item.id as NodeFilterChip)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-secondary text-on-secondary shadow-sm'
                    : item.tone === 'error'
                    ? 'bg-surface-container-low text-error hover:bg-error-container/40'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {item.icon && <span className="material-symbols-outlined text-[16px]">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[230px]">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por MAC, ID o zona..."
              className="w-full pl-9 pr-3 py-1.5 bg-surface-container-low text-on-surface text-[12px] rounded focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded min-w-[220px]">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
              terrain
            </span>
            <select
              aria-label="Filtrar por zona forestal"
              value={zone}
              onChange={(e) => setZone(e.target.value as 'all' | 'norte' | 'central' | 'sur')}
              className="bg-transparent text-on-surface text-[12px] font-semibold w-full focus:outline-none cursor-pointer"
            >
              <option value="all">Todas las Zonas Forestales</option>
              <option value="norte">Sector Norte - Cañón del Río</option>
              <option value="central">Sector Central - Bosque Nativo</option>
              <option value="sur">Sector Sur - Área de Campamento</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Work Area: Table Grid + Side Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Table Container (8 cols) */}
        <div className="xl:col-span-8 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col border border-outline-variant/15">
          <div className="px-5 py-3.5 bg-primary-container text-on-primary flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-secondary-fixed">
                router
              </span>
              <span className="text-[16px] font-semibold tracking-tight">
                Registro Telemétrico en Vivo
              </span>
              <span className="bg-secondary-fixed/20 text-secondary-fixed px-2 py-0.5 rounded font-mono text-[11px]">
                LoRaWAN AS923 / Mesh
              </span>
            </div>
            <button
              type="button"
              onClick={() => showToast('sync', 'Tabla telemétrica sincronizada con Gateway Central.')}
              className="p-1 rounded hover:bg-surface-container-highest/20 transition-colors text-on-primary-container hover:text-on-primary cursor-pointer"
              title="Refrescar tabla"
            >
              <span className="material-symbols-outlined text-[18px]">sync</span>
            </button>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-semibold">Dispositivo</th>
                  <th className="py-2.5 px-4 font-semibold">Tipo</th>
                  <th className="py-2.5 px-4 font-semibold">Ubicación GPS</th>
                  <th className="py-2.5 px-4 font-semibold">Estado</th>
                  <th className="py-2.5 px-4 font-semibold">Batería LiPo</th>
                  <th className="py-2.5 px-4 font-semibold">Señal RSSI / SNR</th>
                  <th className="py-2.5 px-4 font-semibold">Último Eco</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {filteredNodes.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-on-surface-variant text-[13px]">
                      No se encontraron nodos con los filtros actuales.
                    </td>
                  </tr>
                ) : (
                  filteredNodes.map((n) => {
                    const isFocused = n.id === focusedNode.id;
                    return (
                      <tr
                        key={n.id}
                        onClick={() => setSelectedNodeId(n.id)}
                        className={`cursor-pointer transition-colors ${
                          isFocused
                            ? 'bg-secondary-fixed/25'
                            : 'hover:bg-surface-container-low/60'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-mono text-[13px] font-bold ${
                                  n.status === 'Desconectado'
                                    ? 'text-outline'
                                    : isFocused
                                    ? 'text-secondary'
                                    : 'text-primary'
                                }`}
                              >
                                {n.id}
                              </span>
                              {(n.status === 'Batería Crítica' || n.status === 'Alerta SOS') && (
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-error animate-ping" />
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-on-surface-variant">
                              MAC: {n.mac}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                              n.type === 'Repetidor Mesh'
                                ? 'bg-primary text-on-primary'
                                : n.status === 'Desconectado'
                                ? 'bg-surface-container-high text-on-surface-variant'
                                : 'bg-secondary-fixed/50 text-on-secondary-fixed'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {n.type === 'Repetidor Mesh'
                                ? 'hub'
                                : n.type === 'Gateway Central'
                                ? 'cell_tower'
                                : 'emergency'}
                            </span>
                            {n.type}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col max-w-[160px]">
                            <span className="text-[12px] font-medium text-on-surface truncate">
                              {n.location}
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-variant truncate">
                              {n.kmMarker}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              n.status === 'Activo'
                                ? 'bg-tertiary-fixed-dim/30 text-on-tertiary-container'
                                : n.status === 'Batería Crítica' || n.status === 'Alerta SOS'
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-surface-container-highest text-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {n.status === 'Activo'
                                ? 'check_circle'
                                : n.status === 'Desconectado'
                                ? 'cancel'
                                : 'warning'}
                            </span>
                            {n.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <div className="flex flex-col gap-1 w-24">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                              <span
                                className={`font-bold ${
                                  n.batteryPct === 0
                                    ? 'text-outline'
                                    : n.batteryPct < 25
                                    ? 'text-error'
                                    : 'text-tertiary-container'
                                }`}
                              >
                                {n.batteryPct === 0 ? '--' : `${n.batteryPct}%`}
                              </span>
                              <span className="text-on-surface-variant">{n.voltage}</span>
                            </div>
                            <div className="h-1.5 w-full bg-surface-container-high rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  n.batteryPct < 25 ? 'bg-error' : 'bg-tertiary-container'
                                }`}
                                style={{ width: `${n.batteryPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                          {n.signalQuality === 'Silente' ? (
                            <span className="font-mono text-[11px] text-outline">N/A (Silente)</span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <div className="flex flex-col">
                                <span
                                  className={`font-mono text-[11px] font-semibold ${
                                    n.rssi < -100 ? 'text-error' : 'text-on-surface'
                                  }`}
                                >
                                  {n.rssi} dBm
                                </span>
                                <span
                                  className={`font-mono text-[11px] ${
                                    n.rssi < -100
                                      ? 'text-on-surface-variant'
                                      : 'text-tertiary-container'
                                  }`}
                                >
                                  SNR {n.snr}
                                </span>
                              </div>
                              <span
                                className={`material-symbols-outlined text-[18px] ${
                                  n.rssi < -100 ? 'text-error' : 'text-tertiary-container'
                                }`}
                              >
                                {n.rssi < -100 ? 'signal_cellular_1_bar' : 'signal_cellular_alt'}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-mono text-[11px] font-medium ${
                              n.status === 'Desconectado'
                                ? 'text-error font-bold'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            {n.lastEcho}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {isFocused ? (
                            <span className="px-2 py-1 rounded bg-secondary text-on-secondary text-[11px] font-semibold">
                              En Foco
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedNodeId(n.id);
                              }}
                              className="p-1 rounded text-secondary hover:bg-secondary-fixed/40 transition-colors cursor-pointer"
                              title="Ver telemetría"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                query_stats
                              </span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
              Mostrando {filteredNodes.length} de 48 nodos operativos
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded bg-surface-container-highest text-on-surface-variant text-[11px] font-semibold disabled:opacity-40"
              >
                Anterior
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-7 h-7 rounded text-[11px] font-bold flex items-center justify-center ${
                    page === p
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-highest text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(3, p + 1))}
                className="px-2.5 py-1 rounded bg-surface-container-highest text-on-surface text-[11px] font-semibold hover:bg-surface-container-high"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic Lateral Drawer (4 cols) */}
        <div className="xl:col-span-4 bg-surface-container-lowest rounded-xl shadow-md p-5 flex flex-col space-y-4 border border-outline-variant/15">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  developer_board
                </span>
                <span className="text-[20px] text-on-surface font-semibold tracking-tight">
                  Nodo {focusedNode.id}
                </span>
                {focusedNode.status !== 'Activo' && (
                  <span className="px-1.5 py-0.5 rounded bg-error-container text-on-error-container font-mono text-[11px] font-bold uppercase">
                    {focusedNode.status === 'Alerta SOS' ? 'SOS' : 'ALERTA'}
                  </span>
                )}
              </div>
              <span className="text-[12px] text-on-surface-variant">
                ESP32-WROOM-32D | SX1276 LoRa 915MHz
              </span>
            </div>
          </div>

          {/* Field Photo Verification */}
          <div className="relative w-full h-36 rounded-lg overflow-hidden bg-surface-container">
            <ResilientImage
              src={DESIGN_ASSETS.repeaterFieldPhotoUrl}
              alt={`Instalación en campo ${focusedNode.id}`}
              className="w-full h-full object-cover"
              fallbackType="hardware"
              fallbackLabel={focusedNode.gpsLabel}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-transparent to-transparent flex items-end p-3">
              <div className="flex items-center justify-between w-full text-on-primary">
                <span className="font-mono text-[11px] flex items-center gap-1 truncate">
                  <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                  {focusedNode.location}
                </span>
                <span className="font-mono text-[11px] bg-primary/60 px-2 py-0.5 rounded backdrop-blur-xs shrink-0">
                  Altitud: {focusedNode.altitude}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Telemetry Values Box */}
          <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-3 rounded-lg tabular-nums">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                Batería LiFePO4
              </span>
              <span
                className={`font-mono text-[13px] font-bold ${
                  focusedNode.batteryPct < 25 ? 'text-error' : 'text-tertiary-container'
                }`}
              >
                {focusedNode.batteryPct}% ({focusedNode.voltage})
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                Temp. CPU
              </span>
              <span className="font-mono text-[13px] font-bold text-on-surface">
                {focusedNode.cpuTemp}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                Mesh Hops
              </span>
              <span className="font-mono text-[13px] font-bold text-secondary">
                {focusedNode.hops} Saltos
              </span>
            </div>
          </div>

          {/* 24h Discharge SVG Chart */}
          <div className="flex flex-col space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-on-surface font-semibold">
                Descarga de Batería (Últimas 24h)
              </span>
              <span
                className={`font-mono text-[11px] font-medium ${
                  focusedNode.batteryPct < 25 ? 'text-error' : 'text-tertiary-container'
                }`}
              >
                {focusedNode.batteryPct < 25 ? 'Degradación Anómala' : 'Curva Estable'}
              </span>
            </div>
            <div className="w-full bg-surface-container-low rounded-lg p-3 flex flex-col">
              <svg className="w-full h-20 overflow-visible" viewBox="0 0 320 80">
                <defs>
                  <linearGradient id="batteryGrad" x1="0%" x2="0%" y1="0%" y2="100%">
                    <stop
                      offset="0%"
                      stopColor={focusedNode.batteryPct < 25 ? '#ba1a1a' : '#006688'}
                      stopOpacity="0.3"
                    />
                    <stop
                      offset="100%"
                      stopColor={focusedNode.batteryPct < 25 ? '#ba1a1a' : '#006688'}
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                <line
                  opacity="0.4"
                  stroke="#c4c6ce"
                  strokeDasharray="3 3"
                  strokeWidth="0.5"
                  x1="0"
                  x2="320"
                  y1="20"
                  y2="20"
                />
                <line
                  opacity="0.4"
                  stroke="#c4c6ce"
                  strokeDasharray="3 3"
                  strokeWidth="0.5"
                  x1="0"
                  x2="320"
                  y1="50"
                  y2="50"
                />
                {(() => {
                  const pts = focusedNode.batteryHistory.map((val, idx) => {
                    const x = idx * 64;
                    const y = 72 - (val / 100) * 58;
                    return `${x},${y.toFixed(1)}`;
                  });
                  const lineD = `M ${pts.join(' L ')}`;
                  const areaD = `${lineD} L 320,80 L 0,80 Z`;
                  const strokeColor = focusedNode.batteryPct < 25 ? '#ba1a1a' : '#006688';
                  return (
                    <>
                      <path d={areaD} fill="url(#batteryGrad)" />
                      <path d={lineD} fill="none" stroke={strokeColor} strokeWidth="2.5" />
                    </>
                  );
                })()}
              </svg>
              <div className="mt-1 flex items-center justify-between text-on-surface-variant font-mono text-[10px]">
                <span>Carga Solar: {focusedNode.solarWatts}</span>
                <span className={focusedNode.batteryPct < 25 ? 'text-error font-semibold' : ''}>
                  Actual: {focusedNode.batteryPct}%
                </span>
              </div>
            </div>
          </div>

          {/* Realtime Microcontroller Syslog */}
          <div className="flex flex-col space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-on-surface">
                Syslog ESP32 Firmware v2.4.1
              </span>
              <span className="font-mono text-[11px] text-tertiary-container">
                Stream UART / LoRa
              </span>
            </div>
            <div className="bg-primary text-on-primary p-3 rounded-lg font-mono text-[11px] space-y-1 h-36 overflow-y-auto">
              {focusedNode.syslog.map((entry, idx) => (
                <div
                  key={idx}
                  className={
                    entry.level === 'error'
                      ? 'text-error-container font-semibold'
                      : entry.level === 'tx'
                      ? 'text-secondary-fixed'
                      : 'text-on-primary-container'
                  }
                >
                  <span className="text-outline-variant">[{entry.time}]</span> {entry.msg}
                </div>
              ))}
            </div>
          </div>

          {/* Diagnostic Action Controls */}
          <div className="pt-1 flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => {
                appendNodeSyslog(
                  focusedNode.id,
                  'info',
                  'MAINT_TICKET: Orden de mantenimiento solar programada desde consola.'
                );
                showToast(
                  'build_circle',
                  `Mantenimiento de panel solar programado para ${focusedNode.id}.`
                );
              }}
              className="w-full py-2.5 px-4 rounded bg-error text-on-error hover:opacity-90 transition-opacity text-[12px] font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">build_circle</span>
              <span>Programar Mantenimiento Panel Solar</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  appendNodeSyslog(
                    focusedNode.id,
                    'tx',
                    'BEACON_TX: Baliza acústica/LED activada 10s via LoRa downlink.'
                  );
                  showToast('podcasts', `Beacon de localización emitido en ${focusedNode.id}.`);
                }}
                className="py-2 px-3 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  podcasts
                </span>
                <span>Emitir Beacon</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  appendNodeSyslog(
                    focusedNode.id,
                    'warn',
                    'SYS_REBOOT: Reinicio remoto ESP32 solicitado — reconexión en 3s.'
                  );
                  updateNode(focusedNode.id, { lastEcho: 'Reiniciando...' });
                  showToast('restart_alt', `Comando de reinicio enviado a ${focusedNode.id}.`);
                }}
                className="py-2 px-3 rounded bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-error">restart_alt</span>
                <span>Reiniciar ESP32</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Geographic Anchor */}
      <div className="w-full bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4 border border-outline-variant/15">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-secondary-fixed/50 flex items-center justify-center text-secondary shrink-0">
            <span className="material-symbols-outlined text-[28px]">domain_verification</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[16px] text-on-surface font-semibold">
              Respaldo Automático de Topología Mesh Activo
            </span>
            <span className="text-[12px] text-on-surface-variant">
              En caso de caída total de repetidores en cresta, los nodos SOS conmutan a modo salto secundario sobre Sector Central.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex flex-col text-right">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Rendimiento Red
            </span>
            <span className="font-mono text-[13px] text-tertiary-container font-bold tabular-nums">
              99.86% Operativo
            </span>
          </div>
          <span className="inline-block h-8 w-px bg-surface-container-highest" />
          <div className="flex flex-col text-right">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Canal de Emergencia
            </span>
            <span className="font-mono text-[13px] text-secondary font-bold tabular-nums">
              CH_01 915.0
            </span>
          </div>
        </div>
      </div>

      {/* Pair New Device Modal */}
      {pairModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handlePairDevice}
            className="bg-surface-container-lowest rounded-xl max-w-md w-full overflow-hidden shadow-2xl"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed">add_circle</span>
                <h3 className="text-[16px] font-bold">Emparejar Nuevo Nodo ESP32</h3>
              </div>
              <button
                type="button"
                onClick={() => setPairModalOpen(false)}
                className="text-primary-fixed-dim hover:text-white"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  ID del Dispositivo
                </label>
                <input
                  type="text"
                  required
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded text-[13px] font-mono focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Dirección MAC LoRa
                </label>
                <input
                  type="text"
                  required
                  value={newMac}
                  onChange={(e) => setNewMac(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded text-[13px] font-mono focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Tipo de Hardware
                </label>
                <select
                  value={newType}
                  onChange={(e) =>
                    setNewType(e.target.value as 'SOS Pulsador' | 'Repetidor Mesh')
                  }
                  className="w-full px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  <option value="SOS Pulsador">SOS Pulsador (Botón de Pánico)</option>
                  <option value="Repetidor Mesh">Repetidor Mesh Solar</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Ubicación / Sendero
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Mirador Cascada Norte"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>
            <div className="p-4 bg-surface-container-low flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPairModalOpen(false)}
                className="px-4 py-2 rounded bg-surface-container-lowest text-primary text-[13px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-secondary text-on-secondary text-[13px] font-semibold"
              >
                Sincronizar en 915 MHz
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
