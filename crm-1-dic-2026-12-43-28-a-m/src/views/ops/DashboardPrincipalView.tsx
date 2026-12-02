import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LoRaPacketLog } from '../../types';

const WEEKLY_BARS = [
  { day: 'LUN', count: 2, height: '18%', weekend: false },
  { day: 'MAR', count: 3, height: '27%', weekend: false },
  { day: 'MIÉ', count: 1, height: '10%', weekend: false },
  { day: 'JUE', count: 4, height: '36%', weekend: false },
  { day: 'VIE', count: 6, height: '52%', weekend: false },
  { day: 'SÁB', count: 14, height: '100%', weekend: true },
  { day: 'DOM', count: 11, height: '80%', weekend: true },
];

export const DashboardPrincipalView: React.FC = () => {
  const {
    nodes,
    packetLogs,
    addPacketLog,
    alerts,
    setActiveAlertId,
    setSelectedNodeId,
    navigateToOps,
    showToast,
    downloadCsv,
  } = useApp();

  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [streamPaused, setStreamPaused] = useState(false);
  const [pingState, setPingState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [protocolsOpen, setProtocolsOpen] = useState(false);
  const [selectedPacket, setSelectedPacket] = useState<LoRaPacketLog | null>(null);

  const primaryAlert = alerts.find((a) => a.status !== 'Archivada') || alerts[0];
  const activeCount = nodes.filter((n) => n.status === 'Activo' || n.status === 'Alerta SOS').length;
  const lowBatteryCount = nodes.filter((n) => n.batteryPct > 0 && n.batteryPct < 25).length;
  const disconnectedCount = nodes.filter((n) => n.status === 'Desconectado').length;

  useEffect(() => {
    if (streamPaused) return;
    const interval = setInterval(() => {
      const sampleNodes = [
        { id: 'CS-001', loc: 'Mirador Alto del Viento', rssi: -96, snr: '+5.1 dB', batt: 95 },
        { id: 'CS-004', loc: 'Vado del Río Trancura', rssi: -79, snr: '+8.1 dB', batt: 74 },
        { id: 'CS-006', loc: 'Torre Guardaparque Sur', rssi: -68, snr: '+11.4 dB', batt: 100 },
      ];
      const pick = sampleNodes[Math.floor(Math.random() * sampleNodes.length)];
      const now = new Date();
      const time = now.toTimeString().slice(0, 8);
      addPacketLog({
        id: `pkt-${Date.now()}`,
        time,
        relativeTime: 'Ahora',
        nodeId: pick.id,
        location: pick.loc,
        packetType: 'HEARTBEAT',
        payload: `Batt: ${pick.batt}% · Temp: 20°C`,
        rssi: pick.rssi,
        snr: pick.snr,
        bars: pick.rssi > -80 ? 4 : 3,
        statusLabel: 'Operativo',
        severity: 'normal',
      });
    }, 14000);
    return () => clearInterval(interval);
  }, [streamPaused, addPacketLog]);

  const filteredLogs = packetLogs.filter((p) =>
    typeFilter === 'ALL' ? true : p.packetType === typeFilter
  );

  const handleRunPing = () => {
    setPingState('scanning');
    setTimeout(() => {
      setPingState('done');
      showToast('network_ping', 'Diagnóstico de malla completado: 46/48 nodos responden.');
    }, 1300);
  };

  const handleExportLog = () => {
    downloadCsv(
      'bitacora_lora_turno.csv',
      ['Hora', 'Dispositivo', 'Ubicación', 'Tipo Paquete', 'Payload', 'RSSI (dBm)', 'SNR', 'Estado'],
      packetLogs.map((p) => [
        p.time,
        p.nodeId,
        p.location,
        p.packetType,
        p.payload,
        p.rssi,
        p.snr,
        p.statusLabel,
      ])
    );
  };

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* 1. Simulation Banner */}
      <aside
        aria-label="Aviso de Modo de Operación"
        className="w-full bg-secondary-fixed/50 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-sm"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined material-symbols-filled text-secondary text-[22px] shrink-0">
            info
          </span>
          <div className="min-w-0 text-[13px]">
            <span className="text-[12px] text-on-secondary-fixed uppercase tracking-wider font-bold">
              Modo Simulación Operativa Activa:
            </span>{' '}
            <span className="text-on-secondary-fixed-variant">
              Demostración técnica de red de botones de pánico LoRa/ESP32 en Parque Natural El Silencio
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <span className="font-mono text-[11px] bg-surface-container-lowest px-2 py-0.5 rounded text-secondary font-semibold tabular-nums">
            FREC: 915.00 MHz
          </span>
          <span className="font-mono text-[11px] bg-surface-container-lowest px-2 py-0.5 rounded text-on-surface-variant tabular-nums">
            BW: 125 kHz
          </span>
        </div>
      </aside>

      {/* 2. Priority Section: Active Critical SOS Alert */}
      {primaryAlert && (
        <section
          aria-label="Alerta Crítica SOS en Curso"
          className="w-full bg-surface-container-lowest rounded-xl p-4 lg:p-6 shadow-md relative overflow-hidden border border-outline-variant/20"
        >
          <div
            className={`absolute left-0 top-0 bottom-0 w-2 ${
              primaryAlert.status === 'Archivada' ? 'bg-tertiary-container' : 'bg-error'
            }`}
          />
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pl-2">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-bold uppercase tracking-wider ${
                    primaryAlert.status === 'Archivada'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : 'bg-error text-on-error animate-pulse'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">e911_emergency</span>
                  {primaryAlert.status === 'Archivada'
                    ? 'Emergencia Archivada'
                    : 'Emergencia SOS Activa'}
                </span>
                <span className="font-mono text-[13px] text-error font-bold tabular-nums">
                  {primaryAlert.id}
                </span>
                <span className="inline-flex items-center gap-1 text-on-surface-variant text-[11px] font-semibold bg-surface-container px-2 py-0.5 rounded">
                  <span className="material-symbols-outlined text-[14px]">schedule</span>
                  {primaryAlert.relativeTime}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Emitter Node Info */}
                <div className="bg-surface-container-low p-3 rounded">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
                    Nodo Emisor de Campo
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-secondary text-[20px]">
                      radio_button_checked
                    </span>
                    <span className="text-[16px] font-semibold text-on-surface font-mono">
                      {primaryAlert.nodeId}
                    </span>
                    <span className="text-[13px] text-on-surface-variant truncate">
                      ({primaryAlert.location})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 mt-2 font-mono text-[11px] text-on-surface-variant tabular-nums">
                    <span>COORD: {primaryAlert.coords}</span>
                    <span className="text-error font-semibold">
                      ESTADO: {primaryAlert.status === 'Archivada' ? 'RESUELTA' : 'ALARMA DISPARADA'}
                    </span>
                  </div>
                </div>

                {/* LoRa Mesh Routing Path */}
                <div className="bg-surface-container-low p-3 rounded">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
                    Ruta Multi-Salto LoRa Mesh
                  </span>
                  <div className="flex items-center gap-1.5 mt-1.5 overflow-x-auto text-on-surface">
                    <span className="font-mono text-[11px] bg-error-container text-on-error-container px-2 py-0.5 rounded font-bold whitespace-nowrap">
                      {primaryAlert.meshPath[0]}
                    </span>
                    <span className="material-symbols-outlined text-secondary text-[16px] shrink-0">
                      arrow_forward
                    </span>
                    <span className="font-mono text-[11px] bg-surface-container-high text-on-surface px-2 py-0.5 rounded whitespace-nowrap">
                      {primaryAlert.meshPath[1]}
                    </span>
                    <span className="material-symbols-outlined text-secondary text-[16px] shrink-0">
                      arrow_forward
                    </span>
                    <span className="font-mono text-[11px] bg-primary-container text-on-primary px-2 py-0.5 rounded font-bold whitespace-nowrap">
                      {primaryAlert.meshPath[2] || 'Gateway Central'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 font-mono text-[11px] text-on-surface-variant tabular-nums">
                    <span>SALTOS: {primaryAlert.hopsCount} Hops</span>
                    <span>RSSI ENTRADA: {primaryAlert.rssi}</span>
                    <span>SNR: {primaryAlert.snr}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* High-Priority Action Buttons */}
            <div className="flex flex-col sm:flex-row xl:flex-col gap-2 shrink-0 justify-center">
              <button
                type="button"
                onClick={() => {
                  setActiveAlertId(primaryAlert.id);
                  navigateToOps('gestion-de-incidentes');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-error text-on-error rounded text-[14px] font-semibold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Atender Inmediatamente
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveAlertId(primaryAlert.id);
                  navigateToOps('gestion-de-incidentes');
                  showToast('emergency_share', 'Abriendo consola de despacho para Brigada Forestal.');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-container text-on-primary rounded text-[14px] font-semibold shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">emergency_share</span>
                Despachar Brigada Forestal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId(primaryAlert.nodeId);
                  navigateToOps('mapa-de-cobertura');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface-container-high text-on-surface rounded text-[14px] font-semibold hover:bg-surface-container-highest transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">map</span>
                Ver en Mapa de Cobertura
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. Primary Statistical Telemetry Cards (6 KPIs) */}
      <section aria-label="Indicadores Clave del Sistema" className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {/* Total Nodes */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total de Nodos</span>
              <span className="material-symbols-outlined text-[20px] text-secondary">hub</span>
            </div>
            <div>
              <span className="text-[32px] leading-none text-primary font-bold tabular-nums block">
                48
              </span>
              <span className="text-[12px] text-on-surface-variant block mt-1.5">
                32 Emisores · 16 Repetidores
              </span>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">Topología</span>
              <span className="font-mono text-[11px] text-secondary font-semibold">Mesh ESP32</span>
            </div>
          </div>

          {/* Active Nodes */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Nodos Activos</span>
              <span className="material-symbols-outlined text-[20px] text-tertiary-container">
                sensors
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[32px] leading-none text-primary font-bold tabular-nums">
                  {42 + (activeCount > 5 ? 0 : 0)}
                </span>
                <span className="text-[12px] font-semibold text-on-surface-variant tabular-nums">
                  / 48
                </span>
              </div>
              <div className="mt-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-tertiary-fixed-dim/30 text-on-tertiary-container rounded text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  92% de la red
                </span>
              </div>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">Heartbeat</span>
              <span className="font-mono text-[11px] text-tertiary-container font-semibold">
                &lt; 30s OK
              </span>
            </div>
          </div>

          {/* Low Battery Nodes */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Batería Baja</span>
              <span className="material-symbols-outlined text-[20px] text-on-secondary-container">
                battery_alert
              </span>
            </div>
            <div>
              <span className="text-[32px] leading-none text-primary font-bold tabular-nums block">
                {Math.max(4, lowBatteryCount)}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary-fixed/50 text-on-secondary-fixed-variant rounded text-[11px] font-semibold mt-1.5">
                <span className="material-symbols-outlined text-[14px]">warning</span>
                Nodos &lt; 20%
              </span>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">
                Mantenimiento
              </span>
              <span className="font-mono text-[11px] text-secondary font-semibold">
                Ruta B asignada
              </span>
            </div>
          </div>

          {/* Disconnected Nodes */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Sin Comunicación
              </span>
              <span className="material-symbols-outlined text-[20px] text-error">
                signal_disconnected
              </span>
            </div>
            <div>
              <span className="text-[32px] leading-none text-error font-bold tabular-nums block">
                {Math.max(2, disconnectedCount)}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-error-container text-on-error-container rounded text-[11px] font-semibold mt-1.5">
                <span className="material-symbols-outlined text-[14px]">cancel</span>
                Aislados &gt; 15 min
              </span>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">
                CS-014, CS-039
              </span>
              <span className="font-mono text-[11px] text-error font-semibold">Sin enlace</span>
            </div>
          </div>

          {/* Active Incidents */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Alertas Activas</span>
              <span className="material-symbols-outlined text-[20px] text-error">campaign</span>
            </div>
            <div>
              <span className="text-[32px] leading-none text-error font-bold tabular-nums block">
                {alerts.filter((a) => a.status !== 'Archivada').length}
              </span>
              <span className="text-[12px] text-on-surface-variant block mt-1.5">
                Incidentes en curso
              </span>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">Prioridad</span>
              <span className="font-mono text-[11px] text-error font-semibold">1 Crítica / 2 Med</span>
            </div>
          </div>

          {/* Handled Today */}
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Atendidas Hoy</span>
              <span className="material-symbols-outlined text-[20px] text-tertiary-container">
                task_alt
              </span>
            </div>
            <div>
              <span className="text-[32px] leading-none text-primary font-bold tabular-nums block">
                {12 + alerts.filter((a) => a.status === 'Archivada').length}
              </span>
              <span className="text-[12px] text-on-surface-variant block mt-1.5">
                Casos resueltos
              </span>
            </div>
            <div className="mt-3 bg-surface-container-low px-2 py-1 rounded flex items-center justify-between">
              <span className="text-[11px] font-semibold text-on-surface-variant">
                T. Respuesta Prom.
              </span>
              <span className="font-mono text-[11px] text-secondary font-semibold tabular-nums">
                3.8 min
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Telemetry Visualizations & Charts */}
      <section
        aria-label="Visualizaciones de Telemetría y Salud de Red"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Left: Alert Frequency Chart */}
        <div className="lg:col-span-8 bg-surface-container-lowest p-5 lg:p-6 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-on-surface">
                Frecuencia de Alertas por Día y Hora
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Histórico de últimos 7 días con identificación de picos de visitantes en fin de semana
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-on-surface-variant">
                <span className="w-3 h-3 bg-secondary rounded-xs inline-block"></span>
                Semana
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-on-surface-variant">
                <span className="w-3 h-3 bg-error rounded-xs inline-block"></span>
                Pico Fin de Semana
              </span>
            </div>
          </div>

          <div className="w-full h-56 flex flex-col justify-end pt-4">
            <div className="grid grid-cols-7 gap-3 items-end h-44 px-1">
              {WEEKLY_BARS.map((bar) => (
                <div
                  key={bar.day}
                  className="flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      bar.weekend ? 'text-error font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    {bar.count}
                  </span>
                  <div
                    className={`w-full rounded-t transition-all ${
                      bar.weekend
                        ? 'bg-error hover:opacity-90'
                        : 'bg-secondary/80 hover:bg-secondary'
                    }`}
                    style={{ height: bar.height }}
                  />
                  <span
                    className={`text-[11px] font-bold ${
                      bar.weekend ? 'text-error' : 'text-on-surface-variant'
                    }`}
                  >
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 bg-surface-container-low px-4 py-2 rounded flex flex-wrap items-center justify-between gap-2 text-on-surface-variant">
            <span className="text-[12px]">
              Horario con mayor afluencia crítica:{' '}
              <strong className="text-on-surface">11:00 AM - 3:30 PM</strong>
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              Tasa de entrega de paquetes:{' '}
              <strong className="text-secondary font-bold">99.4%</strong>
            </span>
          </div>
        </div>

        {/* Right: Operational Status Donut Chart */}
        <div className="lg:col-span-4 bg-surface-container-lowest p-5 lg:p-6 rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div>
            <h2 className="text-[16px] font-semibold text-on-surface">Distribución de Nodos</h2>
            <p className="text-[12px] text-on-surface-variant">
              Estado operativo sobre 48 nodos LoRa
            </p>
          </div>

          <div className="relative w-48 h-48 mx-auto my-4 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <circle
                className="stroke-surface-container"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                strokeWidth="4"
              />
              <circle
                className="stroke-tertiary-container"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                strokeDasharray="77 88"
                strokeDashoffset="0"
                strokeWidth="4"
              />
              <circle
                className="stroke-secondary-container"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                strokeDasharray="7.3 88"
                strokeDashoffset="-77"
                strokeWidth="4"
              />
              <circle
                className="stroke-error"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                strokeDasharray="3.7 88"
                strokeDashoffset="-84.3"
                strokeWidth="4"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-[24px] leading-none text-primary font-bold tabular-nums">
                48
              </span>
              <span className="text-[11px] font-bold text-on-surface-variant uppercase mt-1">
                Nodos Total
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-tertiary-container shrink-0" />
                <span className="text-[12px] font-semibold text-on-surface">Operativos / Normal</span>
              </div>
              <span className="font-mono text-[13px] text-on-surface font-semibold tabular-nums">
                42 (87.5%)
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-secondary-container shrink-0" />
                <span className="text-[12px] font-semibold text-on-surface">
                  Advertencia Batería
                </span>
              </div>
              <span className="font-mono text-[13px] text-on-surface font-semibold tabular-nums">
                4 (8.3%)
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-error shrink-0" />
                <span className="text-[12px] font-semibold text-on-surface">Sin Conexión</span>
              </div>
              <span className="font-mono text-[13px] text-on-surface font-semibold tabular-nums">
                2 (4.2%)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Recent System Activity & LoRa Transmission Logs */}
      <section
        aria-label="Registro de Transmisiones LoRa Recientes"
        className="w-full bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden border border-outline-variant/15"
      >
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-low">
          <div>
            <h2 className="text-[16px] font-semibold text-on-surface">
              Actividad Reciente y Registro de Telemetría LoRa
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Flujo en tiempo real decodificado por el Gateway Central
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-surface-container px-2.5 py-1.5 rounded">
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                filter_alt
              </span>
              <select
                aria-label="Filtrar tipo de paquete"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent text-[12px] font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="ALL">Todos los Tipos</option>
                <option value="PÁNICO SOS">PÁNICO SOS</option>
                <option value="HEARTBEAT">HEARTBEAT</option>
                <option value="REPORTE TELEMETRÍA">REPORTE TELEMETRÍA</option>
                <option value="MESH_ROUTING_ACK">MESH_ROUTING_ACK</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                setStreamPaused((p) => !p);
                showToast(
                  streamPaused ? 'play_arrow' : 'pause',
                  streamPaused ? 'Flujo de telemetría reanudado.' : 'Flujo de telemetría pausado.'
                );
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-secondary text-on-secondary rounded text-[12px] font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                {streamPaused ? 'play_arrow' : 'refresh'}
              </span>
              {streamPaused ? 'Reanudar Flujo' : 'Pausar Flujo'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-primary-container text-on-primary">
              <tr>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider">
                  Hora
                </th>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider">
                  Dispositivo / ID
                </th>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider">
                  Tipo Paquete LoRa
                </th>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider">
                  RSSI / SNR
                </th>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider">
                  Estado
                </th>
                <th className="py-3 px-4 text-[12px] font-semibold uppercase tracking-wider text-right">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/50">
              {filteredLogs.slice(0, 6).map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.severity === 'critical'
                      ? 'bg-error-container/20 hover:bg-error-container/30 transition-colors'
                      : 'hover:bg-surface-container-low transition-colors'
                  }
                >
                  <td className="py-3 px-4 tabular-nums">
                    <span className="font-mono text-[13px] text-on-surface font-bold">
                      {row.time}
                    </span>
                    <span className="text-[12px] text-on-surface-variant block">
                      {row.relativeTime}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          row.severity === 'critical'
                            ? 'text-error'
                            : row.severity === 'warning'
                            ? 'text-amber-600'
                            : 'text-secondary'
                        }`}
                      >
                        {row.severity === 'critical'
                          ? 'emergency'
                          : row.severity === 'warning'
                          ? 'battery_alert'
                          : row.packetType === 'MESH_ROUTING_ACK'
                          ? 'repeat'
                          : 'radio_button_checked'}
                      </span>
                      <span className="font-mono text-[13px] text-on-surface font-bold">
                        {row.nodeId}
                      </span>
                    </div>
                    <span className="text-[12px] text-on-surface-variant truncate block">
                      {row.location}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[11px] font-bold uppercase ${
                        row.severity === 'critical'
                          ? 'bg-error text-on-error'
                          : row.severity === 'warning'
                          ? 'bg-secondary-fixed text-on-secondary-fixed'
                          : 'bg-surface-container-high text-on-surface'
                      }`}
                    >
                      {row.packetType}
                    </span>
                    <span
                      className={`font-mono text-[11px] block mt-1 ${
                        row.severity === 'warning'
                          ? 'text-error font-semibold'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {row.payload}
                    </span>
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[13px] text-on-surface font-semibold">
                        {row.rssi} dBm
                      </span>
                      <div className="flex gap-0.5 items-end h-3">
                        {[1, 2, 3, 4].map((b) => (
                          <span
                            key={b}
                            className={`w-1 rounded-xs ${
                              b === 1 ? 'h-1' : b === 2 ? 'h-2' : 'h-3'
                            } ${
                              b <= row.bars
                                ? row.bars === 4
                                  ? 'bg-tertiary-container'
                                  : 'bg-secondary'
                                : 'bg-surface-variant'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-on-surface-variant block">
                      SNR: {row.snr}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        row.severity === 'critical'
                          ? 'bg-error text-on-error'
                          : row.severity === 'warning'
                          ? 'bg-secondary-fixed/60 text-on-secondary-fixed-variant'
                          : 'bg-tertiary-fixed-dim/30 text-on-tertiary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px]">
                        {row.severity === 'critical'
                          ? 'priority_high'
                          : row.severity === 'warning'
                          ? 'warning'
                          : 'check'}
                      </span>
                      {row.statusLabel}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {row.severity === 'critical' ? (
                      <button
                        type="button"
                        onClick={() => navigateToOps('gestion-de-incidentes')}
                        className="px-3 py-1 bg-error text-on-error rounded text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                      >
                        Gestionar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedPacket(row)}
                        className="px-3 py-1 bg-surface-container text-on-surface rounded text-[11px] font-semibold hover:bg-surface-container-high cursor-pointer"
                      >
                        Detalles
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between text-on-surface-variant gap-2">
          <span className="font-mono text-[11px] tabular-nums">
            Mostrando {Math.min(filteredLogs.length, 6)} de {1280 + packetLogs.length} paquetes LoRa
            decodificados en la sesión
          </span>
          <span className="text-[11px]">
            Gateway Central MAC:{' '}
            <strong className="font-mono text-on-surface">3C:71:BF:10:9A:80</strong>
          </span>
        </div>
      </section>

      {/* 6. Operational Shortcuts for Dispatcher */}
      <section
        aria-label="Accesos Directos de Despacho y Operación"
        className="w-full bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/15"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold text-on-surface">
              Accesos Rápidos del Operador de Guardia
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Herramientas de diagnóstico de red y contingencia inmediata
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRunPing}
              className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-on-secondary rounded text-[13px] font-semibold shadow-sm hover:opacity-90 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">network_ping</span>
              <span>Realizar Ping de Red</span>
            </button>
            <button
              type="button"
              onClick={handleExportLog}
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface-container text-on-surface rounded text-[13px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">file_download</span>
              <span>Exportar Bitácora del Turno</span>
            </button>
            <button
              type="button"
              onClick={() => setProtocolsOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface-container text-on-surface rounded text-[13px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">menu_book</span>
              <span>Guía de Protocolos de Evacuación</span>
            </button>
          </div>
        </div>

        {pingState !== 'idle' && (
          <div className="mt-3 p-3 bg-tertiary-fixed-dim/20 rounded flex items-center justify-between font-mono text-[11px] text-on-tertiary-container">
            {pingState === 'scanning' ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                  <span>
                    BROADCAST PING ENVIADO: Escaneando 48 nodos en frecuencia 915.00 MHz...
                  </span>
                </div>
                <span className="font-bold">ESPERANDO ACK...</span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-tertiary-container">
                    check_circle
                  </span>
                  <span>
                    DIAGNÓSTICO COMPLETO: Malla operativa normal. 46/48 responden (95.8%). Latencia
                    promedio: 82ms.
                  </span>
                </div>
                <span className="font-bold text-secondary">RUTAS MESH REFRESCADAS</span>
              </>
            )}
          </div>
        )}
      </section>

      {/* Packet Detail Modal */}
      {selectedPacket && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">router</span>
                <h3 className="text-[16px] font-bold text-primary">
                  Trama LoRa — {selectedPacket.nodeId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPacket(null)}
                className="p-1 rounded hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="bg-surface-container-low p-3 rounded font-mono text-[12px] space-y-1.5">
              <div>Hora UTC-5: {selectedPacket.time}</div>
              <div>Ubicación: {selectedPacket.location}</div>
              <div>Tipo: {selectedPacket.packetType}</div>
              <div>Payload: {selectedPacket.payload}</div>
              <div>
                RF: {selectedPacket.rssi} dBm · SNR {selectedPacket.snr}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId(selectedPacket.nodeId);
                  setSelectedPacket(null);
                  navigateToOps('monitoreo-de-nodos');
                }}
                className="px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold"
              >
                Inspeccionar Nodo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evacuation Protocols Modal */}
      {protocolsOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[24px]">
                  menu_book
                </span>
                <h3 className="text-[16px] font-bold text-primary">
                  Protocolos de Evacuación y Respuesta IHC-ISO 9241
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProtocolsOpen(false)}
                className="p-1 rounded hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3 text-[13px] text-on-surface">
              <div className="p-3 bg-surface-container-low rounded">
                <strong className="text-error block mb-1">
                  Nivel 1 — Emergencia SOS (Botón Físico &gt; 3s)
                </strong>
                Verificar coordenadas GNSS fijas, enviar ACK LoRa al nodo para encender baliza LED de
                confirmación y despachar brigada en &lt; 5 min.
              </div>
              <div className="p-3 bg-surface-container-low rounded">
                <strong className="text-secondary block mb-1">
                  Nivel 2 — Contingencia de Enlace Mesh
                </strong>
                Si un repetidor cae por batería &lt; 15%, conmutar ruta secundaria por Sector Central
                y notificar al área de soporte CRM.
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setProtocolsOpen(false)}
                className="px-4 py-2 bg-primary text-on-primary rounded text-[13px] font-semibold"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
