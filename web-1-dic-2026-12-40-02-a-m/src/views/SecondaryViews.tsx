import React, { useMemo, useState } from 'react';
import { ASSET_IMAGES, WEEKLY_ALERT_STATS } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';
import { exportLogsCsv, exportNodesCsv } from '../utils/exportCsv';

/* 1. ALERTAS DE EMERGENCIA */
export const EmergencyAlertsView: React.FC = () => {
  const {
    incident,
    nodes,
    setActiveRoute,
    openNodeDrawer,
    focusNodeOnMap,
    triggerStrobePing,
    setSimulationDrillOpen,
  } = useControlCenter();

  const alertNodes = nodes.filter(
    (n) =>
      n.status === 'sos' ||
      n.status === 'bateria-baja' ||
      n.status === 'sin-comunicacion'
  );

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-error">
            Cola de Prioridad Crítica y Preventiva
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Centro de Alertas de Emergencia
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setSimulationDrillOpen(true)}
          className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <span className="material-symbols-outlined text-base">
            assignment_late
          </span>
          <span>Simular Alerta SOS</span>
        </button>
      </div>

      {!incident.closed && (
        <div className="bg-error-container text-on-error-container rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-error text-on-error flex items-center justify-center shrink-0 animate-pulse">
              <span className="material-symbols-outlined material-symbols-filled text-2xl">
                e911_emergency
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-error text-on-error text-[11px] font-bold uppercase">
                  SOS Activo · {incident.alertCode}
                </span>
                <span className="text-sm font-bold">
                  Incidente #{incident.id} — Nodo {incident.nodeId}
                </span>
              </div>
              <p className="text-sm mt-1">
                {incident.nodeName} · {incident.brigadeName} en desplazamiento (
                {incident.etaMinutes} min ETA).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerStrobePing}
              className="px-3.5 py-2 rounded-lg bg-surface text-on-surface text-xs font-semibold hover:bg-surface-container cursor-pointer"
            >
              Pulso Estroboscópico
            </button>
            <button
              type="button"
              onClick={() => focusNodeOnMap(incident.nodeId)}
              className="px-3.5 py-2 rounded-lg bg-surface text-on-surface text-xs font-semibold hover:bg-surface-container cursor-pointer"
            >
              Ver en Mapa
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('gestion-de-emergencias')}
              className="px-4 py-2 rounded-lg bg-error text-on-error text-xs font-bold shadow-sm hover:opacity-95 cursor-pointer"
            >
              Abrir Gestión
            </button>
          </div>
        </div>
      )}

      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-surface-container-low flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-primary">
            Alertas Activas y Advertencias de Red ({alertNodes.length})
          </h2>
        </div>
        <div className="divide-y divide-surface-container">
          {alertNodes.map((node) => {
            const isSos = node.status === 'sos';
            const isOffline = node.status === 'sin-comunicacion';
            return (
              <div
                key={node.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isSos
                        ? 'bg-error text-on-error'
                        : isOffline
                        ? 'bg-surface-container-highest text-outline'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined">
                      {isSos
                        ? 'sos'
                        : isOffline
                        ? 'portable_wifi_off'
                        : 'battery_alert'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {node.id}
                      </span>
                      <span className="text-sm font-bold text-on-surface">
                        {node.name}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {isSos
                        ? 'Botón físico de pánico activado · Atención inmediata'
                        : isOffline
                        ? `Sin heartbeat desde ${node.lastSeenTime} · Revisar enlace RF`
                        : `Batería crítica al ${node.batteryPct}% (${node.voltageV}V) · Requiere recambio`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => focusNodeOnMap(node.id)}
                    className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                  >
                    Ubicar
                  </button>
                  <button
                    type="button"
                    onClick={() => openNodeDrawer(node.id)}
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
                  >
                    Inspeccionar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* 2. HISTORIAL DE EVENTOS */
export const EventHistoryView: React.FC = () => {
  const { liveLogs, showToast } = useControlCenter();
  const [catFilter, setCatFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveLogs.filter((entry) => {
      if (catFilter !== 'all' && entry.category !== catFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.nodeId.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q)
      );
    });
  }, [catFilter, liveLogs, query]);

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Trazabilidad y Auditoría LoRaWAN
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Historial Completo de Eventos
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            exportLogsCsv(filtered);
            showToast('Historial completo exportado a CSV', 'file_download', 'success');
          }}
          className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <span className="material-symbols-outlined text-base">
            file_download
          </span>
          <span>Exportar Auditoría CSV</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-base text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por nodo, evento o detalle..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-2 focus:outline-secondary"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            ['all', 'Todos'],
            ['sos', 'SOS'],
            ['comando', 'Comandos'],
            ['bateria', 'Batería'],
            ['telemetria', 'Telemetría'],
            ['gateway', 'Gateway'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCatFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                catFilter === key
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-surface-container">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-2"
          >
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-secondary tabular-nums">
                  {entry.time}
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-high text-primary text-[11px] font-bold">
                  {entry.nodeId}
                </span>
                <span
                  className={`text-sm font-bold ${
                    entry.category === 'sos' ? 'text-error' : 'text-on-surface'
                  }`}
                >
                  {entry.title}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant">
                {entry.description}
              </p>
            </div>
            <div className="text-xs text-on-surface-variant font-mono tabular-nums shrink-0">
              {entry.metaLeft} · {entry.metaCenter}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 3. USUARIOS Y OPERADORES */
export const UsersAndOperatorsView: React.FC = () => {
  const { operators, toggleOperatorStatus } = useControlCenter();

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1440px] mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
          Personal de Consola y Brigadas SAR
        </span>
        <h1 className="font-display text-2xl font-bold text-primary">
          Usuarios, Operadores y Cuadrillas de Rescate
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {operators.map((op) => {
          const isField = op.status === 'En Terreno';
          const isShift = op.status === 'En Turno';
          return (
            <div
              key={op.id}
              className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {op.id === 'OP-01' ? (
                    <img
                      src={ASSET_IMAGES.operatorAvatar}
                      alt={op.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm">
                      {op.name
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                  <div>
                    <h2 className="font-display text-base font-bold text-primary">
                      {op.name}
                    </h2>
                    <p className="text-xs text-on-surface-variant">{op.role}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                    isField
                      ? 'bg-error-container text-on-error-container'
                      : isShift
                      ? 'bg-tertiary-container text-tertiary-fixed'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {op.status}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 text-xs text-on-surface-variant bg-surface-container-low p-3 rounded-lg">
                <div className="flex justify-between">
                  <span>Turno:</span>
                  <span className="font-semibold text-on-surface">
                    {op.shift}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Canal Radio:</span>
                  <span className="font-semibold text-secondary">
                    {op.channel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sector / Móvil:</span>
                  <span className="font-semibold text-on-surface">
                    {op.sector} ({op.phoneExt})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleOperatorStatus(op.id)}
                className="w-full py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-bold text-primary transition-colors cursor-pointer"
              >
                Cambiar Estado de Disponibilidad
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 4. REPORTES Y ESTADÍSTICAS */
export const ReportsStatsView: React.FC = () => {
  const { nodes, liveLogs, showToast } = useControlCenter();

  const avgBattery = Math.round(
    nodes.reduce((acc, n) => acc + n.batteryPct, 0) / nodes.length
  );

  return (
    <div className="p-6 flex flex-col gap-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Analítica Operacional del Parque Nacional
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Reportes y Estadísticas de Cobertura
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportNodesCsv(nodes);
              showToast('Inventario de 28 nodos exportado a CSV', 'file_download', 'success');
            }}
            className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-bold hover:bg-surface-container-high cursor-pointer"
          >
            Exportar Nodos (CSV)
          </button>
          <button
            type="button"
            onClick={() => {
              exportLogsCsv(liveLogs);
              showToast('Reporte de incidentes exportado a CSV', 'file_download', 'success');
            }}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
          >
            Exportar Auditoría (CSV)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
          <span className="text-xs font-bold text-on-surface-variant uppercase">
            Tiempo Promedio Despacho
          </span>
          <p className="font-display text-3xl font-bold text-primary mt-2">
            3.8 min
          </p>
          <span className="text-xs text-on-tertiary-container font-semibold">
            -18% vs mes anterior
          </span>
        </div>
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
          <span className="text-xs font-bold text-on-surface-variant uppercase">
            Disponibilidad Mesh 915 MHz
          </span>
          <p className="font-display text-3xl font-bold text-primary mt-2">
            98.2%
          </p>
          <span className="text-xs text-on-surface-variant">
            18,500 ha cubiertas
          </span>
        </div>
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
          <span className="text-xs font-bold text-on-surface-variant uppercase">
            Salud Promedio Baterías
          </span>
          <p className="font-display text-3xl font-bold text-secondary mt-2">
            {avgBattery}%
          </p>
          <span className="text-xs text-on-surface-variant">
            Paneles solares LiFePO4
          </span>
        </div>
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
          <span className="text-xs font-bold text-on-surface-variant uppercase">
            Alertas Atendidas (Mes)
          </span>
          <p className="font-display text-3xl font-bold text-primary mt-2">
            14
          </p>
          <span className="text-xs text-on-surface-variant">
            100% con trazabilidad completa
          </span>
        </div>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
        <h2 className="font-display text-base font-bold text-primary mb-4">
          Distribución Semanal de Activaciones SOS
        </h2>
        <div className="h-48 flex items-end justify-between gap-4 pt-4">
          {WEEKLY_ALERT_STATS.map((d) => (
            <div
              key={d.day}
              className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
            >
              <span className="text-xs font-bold text-on-surface tabular-nums">
                {d.count}
              </span>
              <div
                className={`w-full max-w-[56px] rounded-t-lg ${
                  d.highlight === 'error'
                    ? 'bg-error'
                    : d.highlight === 'primary'
                    ? 'bg-primary'
                    : 'bg-secondary-container'
                }`}
                style={{ height: `${d.heightPct}%` }}
              />
              <span className="text-xs font-semibold text-on-surface-variant">
                {d.day}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5. CONFIGURACIÓN DEL SISTEMA */
export const SystemSettingsView: React.FC = () => {
  const { config, setConfig, showToast, highContrast, toggleHighContrast } =
    useControlCenter();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Parámetros de Gateway LoRa 915 MHz guardados', 'settings', 'success');
  };

  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
          Gateway Central #01 · Semtech SX1262
        </span>
        <h1 className="font-display text-2xl font-bold text-primary">
          Configuración del Sistema LoRaWAN
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-on-surface">
              Banda de Frecuencia Regional
            </label>
            <select
              value={config.frequencyMhz}
              onChange={(e) =>
                setConfig((c) => ({ ...c, frequencyMhz: e.target.value }))
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface"
            >
              <option value="915.00 MHz (AU915)">915.00 MHz (AU915)</option>
              <option value="902-928 MHz (US915)">902-928 MHz (US915)</option>
              <option value="868.10 MHz (EU868)">868.10 MHz (EU868)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-on-surface">
              Modulación LoRa (Spreading Factor / BW)
            </label>
            <select
              value={config.spreadingFactor}
              onChange={(e) =>
                setConfig((c) => ({ ...c, spreadingFactor: e.target.value }))
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low text-sm text-on-surface"
            >
              <option value="SF10 / 125 kHz">SF10 / 125 kHz (Largo Alcance)</option>
              <option value="SF9 / 125 kHz">SF9 / 125 kHz (Balanceado)</option>
              <option value="SF7 / 125 kHz">SF7 / 125 kHz (Alta Tasa)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-on-surface">
              Potencia de Transmisión TX (dBm)
            </label>
            <input
              type="number"
              min={10}
              max={22}
              value={config.txPowerDbm}
              onChange={(e) =>
                setConfig((c) => ({ ...c, txPowerDbm: Number(e.target.value) }))
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low text-sm font-mono text-on-surface"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-on-surface">
              Duración Pulso Estroboscópico (seg)
            </label>
            <input
              type="number"
              min={30}
              max={600}
              step={30}
              value={config.strobeDurationSec}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  strobeDurationSec: Number(e.target.value),
                }))
              }
              className="px-3 py-2 rounded-lg bg-surface-container-low text-sm font-mono text-on-surface"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-surface-container">
          <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
            <div>
              <span className="text-sm font-bold text-on-surface block">
                Activar Sirena Automática ante Trama SOS
              </span>
              <span className="text-xs text-on-surface-variant">
                Dispara alerta acústica en consola central al recibir pánico
                verificado.
              </span>
            </div>
            <input
              type="checkbox"
              checked={config.autoSirenOnSos}
              onChange={(e) =>
                setConfig((c) => ({ ...c, autoSirenOnSos: e.target.checked }))
              }
              className="w-4 h-4 accent-primary"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
            <div>
              <span className="text-sm font-bold text-on-surface block">
                Modo Alto Contraste (Accesibilidad A11y)
              </span>
              <span className="text-xs text-on-surface-variant">
                Maximiza el contraste tipográfico para operación en exteriores o
                baja visibilidad.
              </span>
            </div>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={toggleHighContrast}
              className="w-4 h-4 accent-primary"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Guardar Configuración de Consola
          </button>
        </div>
      </form>
    </div>
  );
};
