import React, { useState } from 'react';
import { ASSET_IMAGES, WEEKLY_ALERT_STATS } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';
import { exportLogsCsv } from '../utils/exportCsv';

function formatElapsedMin(seconds: number): string {
  const mins = Math.max(1, Math.floor(seconds / 60));
  return `Hace ${mins} min`;
}

export const DashboardView: React.FC = () => {
  const {
    nodes,
    incident,
    liveLogs,
    setActiveRoute,
    openNodeDrawer,
    focusNodeOnMap,
    testAcousticSiren,
    syncRtcBroadcast,
    setSimulationDrillOpen,
    showToast,
  } = useControlCenter();

  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [mapImgError, setMapImgError] = useState(false);

  const totalNodes = nodes.length;
  const repeatersCount = nodes.filter((n) => n.type === 'repetidores').length;
  const emittersCount = nodes.filter((n) => n.type === 'emisores').length;
  const optimalCount = nodes.filter(
    (n) => n.status === 'activos' || n.status === 'sos'
  ).length;
  const offlineCount = nodes.filter(
    (n) => n.status === 'sin-comunicacion'
  ).length;
  const lowBatteryNodes = nodes.filter((n) => n.status === 'bateria-baja');
  const activeAlertsCount = incident.closed ? 0 : 1;
  const optimalPct = Math.round((optimalCount / totalNodes) * 100);

  return (
    <div className="flex flex-col w-full">
      {/* BANNER PRIORITARIO DE EMERGENCIA ACTIVA */}
      {!incident.closed ? (
        <section className="w-full bg-error-container text-on-error-container shadow-md px-6 py-4 mb-6">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-error flex items-center justify-center text-on-error shadow-sm animate-pulse">
                <span className="material-symbols-outlined material-symbols-filled text-2xl">
                  emergency_home
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-error text-on-error text-[11px] font-bold uppercase tracking-wide">
                    Prioridad Crítica
                  </span>
                  <span className="font-display text-base font-bold text-on-error-container tracking-tight">
                    ¡ALERTA CRÍTICA EN CURSO: {incident.alertCode}!
                  </span>
                  <span className="text-[11px] font-semibold text-on-error-container/80 flex items-center gap-1 tabular-nums">
                    <span className="material-symbols-outlined text-xs">
                      schedule
                    </span>
                    {formatElapsedMin(incident.elapsedSeconds)} ({incident.triggeredAt})
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-on-error-container text-sm">
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-base text-error">
                      fmd_bad
                    </span>
                    <span>
                      <strong>Emisor:</strong> Nodo {incident.nodeId} (
                      {incident.nodeName})
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-base text-error">
                      touch_app
                    </span>
                    <span>
                      <strong>Evento:</strong> Botón de Pánico SOS Físico Activado
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="text-[11px] font-bold uppercase text-on-error-container/70">
                    Ruta Mesh LoRa:
                  </span>
                  <button
                    type="button"
                    onClick={() => openNodeDrawer(incident.nodeId)}
                    className="px-1.5 py-0.5 rounded bg-surface text-on-surface text-[11px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    {incident.nodeId} [915 MHz]
                  </button>
                  <span className="material-symbols-outlined text-xs text-on-error-container/70">
                    trending_flat
                  </span>
                  <button
                    type="button"
                    onClick={() => openNodeDrawer('CS-005')}
                    className="px-1.5 py-0.5 rounded bg-surface text-on-surface text-[11px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    CS-005 (Repetidor Cumbre)
                  </button>
                  <span className="material-symbols-outlined text-xs text-on-error-container/70">
                    trending_flat
                  </span>
                  <button
                    type="button"
                    onClick={() => openNodeDrawer('CS-001')}
                    className="px-1.5 py-0.5 rounded bg-surface text-on-surface text-[11px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Gateway Central
                  </button>
                  <span className="inline-flex items-center gap-1 ml-2 text-[11px] text-error font-bold">
                    <span className="w-2 h-2 rounded-full bg-error animate-ping" />
                    Atención Requerida Inmediata
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveRoute('gestion-de-emergencias')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-error text-on-error text-sm font-semibold shadow-md hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined material-symbols-filled text-base">
                  warning
                </span>
                <span>Gestionar Emergencia Ahora</span>
              </button>
              <button
                type="button"
                onClick={() => focusNodeOnMap(incident.nodeId)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface text-sm font-semibold shadow-sm hover:bg-surface-container transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-secondary">
                  explore
                </span>
                <span>Ver Ubicación en Mapa</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="w-full bg-tertiary-container text-tertiary-fixed shadow-sm px-6 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined material-symbols-filled text-2xl">
              verified_user
            </span>
            <div>
              <p className="text-sm font-bold">
                Red LoRa en Vigilancia Nominal · Sin emergencias activas
              </p>
              <p className="text-xs text-tertiary-fixed/80">
                Incidente #{incident.id} cerrado y archivado correctamente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSimulationDrillOpen(true)}
            className="px-4 py-2 rounded-lg bg-surface text-primary text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer"
          >
            Iniciar Nuevo Simulacro SOS
          </button>
        </section>
      )}

      {/* CONTENEDOR PRINCIPAL INTERNO */}
      <div className="px-6 flex flex-col gap-6 pb-12">
        {/* FILA DE TARJETAS ESTADÍSTICAS Y TELEMETRÍA (KPIs) */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* KPI 1 */}
          <button
            type="button"
            onClick={() => setActiveRoute('monitoreo-de-nodos')}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                Nodos Totales
              </span>
              <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-base">hub</span>
              </span>
            </div>
            <div>
              <span className="font-display text-2xl text-primary block leading-none font-bold tabular-nums">
                {totalNodes}
              </span>
              <span className="text-xs text-on-surface-variant mt-1 block tabular-nums">
                {emittersCount} Pánico · {repeatersCount} Repetidores
              </span>
            </div>
          </button>

          {/* KPI 2 */}
          <button
            type="button"
            onClick={() => setActiveRoute('monitoreo-de-nodos')}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                Nodos Activos
              </span>
              <span className="w-8 h-8 rounded-lg bg-tertiary-container flex items-center justify-center text-tertiary-fixed">
                <span className="material-symbols-outlined text-base">
                  sensors
                </span>
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-display text-2xl text-on-surface font-bold leading-none">
                  {optimalCount}
                </span>
                <span className="text-[11px] text-on-tertiary-container font-bold">
                  {optimalPct}%
                </span>
              </div>
              <span className="text-xs text-on-surface-variant mt-1 block">
                Red Mesh en Operación
              </span>
            </div>
          </button>

          {/* KPI 3 */}
          <button
            type="button"
            onClick={() => openNodeDrawer('CS-004')}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                Sin Señal
              </span>
              <span className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-outline">
                <span className="material-symbols-outlined text-base">
                  portable_wifi_off
                </span>
              </span>
            </div>
            <div>
              <span className="font-display text-2xl text-on-surface font-bold leading-none tabular-nums">
                {offlineCount}
              </span>
              <span
                className="text-xs text-outline mt-1 block truncate"
                title="CS-004: Cañón del Silencio"
              >
                CS-004 (Cañón Silencio)
              </span>
            </div>
          </button>

          {/* KPI 4 */}
          <button
            type="button"
            onClick={() => openNodeDrawer(lowBatteryNodes[0]?.id || 'CS-003')}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                Batería &lt; 20%
              </span>
              <span className="w-8 h-8 rounded-lg bg-surface-variant flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-base">
                  battery_alert
                </span>
              </span>
            </div>
            <div>
              <span className="font-display text-2xl text-on-surface font-bold leading-none tabular-nums">
                {lowBatteryNodes.length}
              </span>
              <span className="text-xs text-on-surface-variant mt-1 block truncate tabular-nums">
                {lowBatteryNodes
                  .map((n) => `${n.id}: ${n.batteryPct}%`)
                  .join(' · ') || 'Sin alertas'}
              </span>
            </div>
          </button>

          {/* KPI 5 */}
          <button
            type="button"
            onClick={() => setActiveRoute('alertas-de-emergencia')}
            className={`p-4 rounded-xl shadow-sm flex flex-col justify-between text-left transition-opacity hover:opacity-95 cursor-pointer ${
              activeAlertsCount > 0
                ? 'bg-error text-on-error'
                : 'bg-surface-container-lowest text-on-surface'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  activeAlertsCount > 0
                    ? 'text-on-error/85'
                    : 'text-on-surface-variant'
                }`}
              >
                Alertas Activas
              </span>
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  activeAlertsCount > 0
                    ? 'bg-on-error/20 text-on-error'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span
                  className={`material-symbols-outlined material-symbols-filled text-base ${
                    activeAlertsCount > 0 ? 'animate-bounce' : ''
                  }`}
                >
                  notifications_active
                </span>
              </span>
            </div>
            <div>
              <span className="font-display text-2xl font-bold leading-none block tabular-nums">
                {activeAlertsCount}
              </span>
              <span
                className={`text-xs mt-1 block font-bold ${
                  activeAlertsCount > 0
                    ? 'text-on-error/95'
                    : 'text-on-surface-variant'
                }`}
              >
                {activeAlertsCount > 0 ? 'Crítica en Curso' : 'Consola Despejada'}
              </span>
            </div>
          </button>

          {/* KPI 6 */}
          <button
            type="button"
            onClick={() => setActiveRoute('reportes-y-estadisticas')}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
                Atendidas Mes
              </span>
              <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-base">
                  verified
                </span>
              </span>
            </div>
            <div>
              <span className="font-display text-2xl text-on-surface font-bold leading-none tabular-nums">
                {incident.closed ? 15 : 14}
              </span>
              <span className="text-xs text-on-surface-variant mt-1 block tabular-nums">
                Promedio: 3.8 min desp.
              </span>
            </div>
          </button>
        </div>

        {/* SECCIÓN PRINCIPAL EN GRID ASIMÉTRICO (7 / 5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* PANEL IZQUIERDO (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Mini-mapa en vivo */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-secondary text-xl">
                    satellite_alt
                  </span>
                  <h2 className="font-display text-base font-semibold text-on-surface truncate">
                    Mapa Táctico de Nodos · Parque Natural
                  </h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant text-[11px] font-bold whitespace-nowrap">
                    Banda ISM 915 MHz
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveRoute('mapa-de-cobertura')}
                    title="Expandir mapa"
                    className="p-1.5 rounded bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">
                      fullscreen
                    </span>
                  </button>
                </div>
              </div>

              <div className="relative w-full h-80 rounded-xl overflow-hidden shadow-sm bg-primary-container">
                {!mapImgError && (
                  <img
                    src={ASSET_IMAGES.tacticalParkMap}
                    alt="Mapa Táctico de Cobertura Parque Natural"
                    referrerPolicy="no-referrer"
                    onError={() => setMapImgError(true)}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-primary/25 pointer-events-none" />

                {/* SOS Marker CS-002 */}
                {!incident.closed && (
                  <button
                    type="button"
                    onClick={() => openNodeDrawer(incident.nodeId)}
                    className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
                  >
                    <div className="relative flex items-center justify-center">
                      <span className="absolute w-12 h-12 bg-error rounded-full opacity-75 animate-ping" />
                      <span className="relative w-8 h-8 bg-error text-on-error rounded-full flex items-center justify-center font-bold shadow-lg group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-sm">
                          sos
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 px-2 py-0.5 rounded bg-inverse-surface/90 text-inverse-on-surface text-[11px] font-bold shadow-md whitespace-nowrap">
                      {incident.nodeId}: SOS Activo (Km 4.2)
                    </div>
                  </button>
                )}

                {/* Repeater CS-005 */}
                <button
                  type="button"
                  onClick={() => openNodeDrawer('CS-005')}
                  className="absolute top-1/4 right-1/4 flex flex-col items-center cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-sm">
                      cell_tower
                    </span>
                  </div>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-inverse-surface/85 text-inverse-on-surface text-[10px] font-bold">
                    CS-005 (Rep.)
                  </span>
                </button>

                {/* Offline CS-004 */}
                <button
                  type="button"
                  onClick={() => openNodeDrawer('CS-004')}
                  className="absolute bottom-1/4 left-1/4 flex flex-col items-center cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-surface-dim text-outline flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-sm">
                      signal_wifi_bad
                    </span>
                  </div>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-inverse-surface/85 text-inverse-on-surface text-[10px] font-bold">
                    CS-004 (Offline)
                  </span>
                </button>

                {/* Gateway 01 */}
                <button
                  type="button"
                  onClick={() => openNodeDrawer('CS-001')}
                  className="absolute bottom-1/3 right-1/3 flex flex-col items-center cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-container text-tertiary-fixed flex items-center justify-center shadow-md ring-2 ring-surface group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-base">
                      foundation
                    </span>
                  </div>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-primary-container text-on-primary text-[10px] font-bold">
                    Gateway 01
                  </span>
                </button>

                {/* Map Legend */}
                <div className="absolute bottom-3 left-3 bg-surface/95 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-md flex items-center gap-3 text-on-surface text-[11px] font-bold">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container" />
                    Operativo
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-error" />
                    Alerta
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-outline" />
                    Sin Enlace
                  </span>
                </div>

                <div className="absolute top-3 right-3 bg-inverse-surface/90 text-inverse-on-surface px-2.5 py-1 rounded text-[11px] font-mono tabular-nums">
                  GPS: 38.1402° S, 71.9288° W
                </div>
              </div>
            </div>

            {/* Gráficos Secundarios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gráfico: Histórico Semanal */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-on-surface">
                      Histórico Semanal
                    </h3>
                    <span className="text-xs text-on-surface-variant">
                      Alertas recibidas por jornada
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant text-[11px] font-bold">
                    7 días
                  </span>
                </div>

                <div className="w-full h-36 flex items-end justify-between gap-2 pt-2 pb-1">
                  {WEEKLY_ALERT_STATS.map((item) => {
                    const barColor =
                      item.highlight === 'error'
                        ? 'bg-error'
                        : item.highlight === 'primary'
                        ? 'bg-primary'
                        : item.highlight === 'secondary'
                        ? 'bg-secondary-container'
                        : 'bg-surface-container-high';
                    const textColor =
                      item.highlight === 'error'
                        ? 'text-error font-bold'
                        : item.highlight === 'primary'
                        ? 'text-primary font-bold'
                        : 'text-on-surface-variant';
                    return (
                      <button
                        key={item.day}
                        type="button"
                        onMouseEnter={() => setHoveredDay(item.day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onClick={() =>
                          showToast(
                            `${item.day}: ${item.count} alertas registradas en la red`,
                            'analytics'
                          )
                        }
                        className="flex-1 flex flex-col items-center gap-1 h-full justify-end cursor-pointer group"
                      >
                        <span
                          className={`text-[11px] tabular-nums transition-transform ${
                            hoveredDay === item.day ? 'scale-110' : ''
                          } ${textColor}`}
                        >
                          {item.count}
                        </span>
                        <div
                          className={`w-full rounded-t transition-opacity group-hover:opacity-85 ${barColor}`}
                          style={{ height: `${item.heightPct}%` }}
                        />
                        <span className={`text-[11px] ${textColor}`}>
                          {item.day}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 text-right">
                  <span className="text-[11px] text-on-surface-variant font-bold">
                    Pico registrado: Fin de semana (+140% afluencia)
                  </span>
                </div>
              </div>

              {/* Salud de la Red LoRa */}
              <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Salud de la Red LoRa
                  </h3>
                  <span className="text-[11px] text-on-tertiary-container font-bold tabular-nums">
                    {optimalPct}% Opt.
                  </span>
                </div>

                <div className="flex items-center justify-center gap-4 py-2">
                  <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                    <svg
                      className="w-28 h-28 transform -rotate-90"
                      viewBox="0 0 36 36"
                    >
                      <circle
                        className="stroke-surface-container"
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15.915"
                        strokeWidth="3.5"
                      />
                      <circle
                        className="stroke-primary"
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15.915"
                        strokeDasharray="85 15"
                        strokeDashoffset="0"
                        strokeWidth="3.8"
                      />
                      <circle
                        className="stroke-secondary"
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15.915"
                        strokeDasharray="7 93"
                        strokeDashoffset="-85"
                        strokeWidth="3.8"
                      />
                      <circle
                        className="stroke-error"
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15.915"
                        strokeDasharray="4 96"
                        strokeDashoffset="-92"
                        strokeWidth="3.8"
                      />
                      <circle
                        className="stroke-outline"
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15.915"
                        strokeDasharray="4 96"
                        strokeDashoffset="-96"
                        strokeWidth="3.8"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-display text-base font-bold text-on-surface leading-tight tabular-nums">
                        {totalNodes}
                      </span>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                        Nodos
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 flex-1 min-w-0 text-xs tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 truncate text-on-surface-variant font-semibold">
                        <span className="w-2.5 h-2.5 rounded-sm bg-primary shrink-0" />
                        Óptimos
                      </span>
                      <span className="font-bold text-on-surface">
                        85% ({optimalCount})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 truncate text-on-surface-variant font-semibold">
                        <span className="w-2.5 h-2.5 rounded-sm bg-secondary shrink-0" />
                        Batería Baja
                      </span>
                      <span className="font-bold text-on-surface">
                        7% ({lowBatteryNodes.length})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 truncate text-on-surface-variant font-semibold">
                        <span className="w-2.5 h-2.5 rounded-sm bg-error shrink-0" />
                        Sin Señal
                      </span>
                      <span className="font-bold text-on-surface">
                        4% ({offlineCount})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 truncate text-on-surface-variant font-semibold">
                        <span className="w-2.5 h-2.5 rounded-sm bg-outline shrink-0" />
                        Mant. Técnico
                      </span>
                      <span className="font-bold text-on-surface">4% (1)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden flex">
                    <div className="bg-primary h-full" style={{ width: '85%' }} />
                    <div
                      className="bg-secondary h-full"
                      style={{ width: '7%' }}
                    />
                    <div className="bg-error h-full" style={{ width: '4%' }} />
                    <div className="bg-outline h-full" style={{ width: '4%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PANEL DERECHO (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Bitácora en Tiempo Real */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col flex-1">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">
                    receipt_long
                  </span>
                  <h2 className="font-display text-base font-semibold text-on-surface">
                    Bitácora en Tiempo Real
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-ping" />
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    En Vivo
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {liveLogs.slice(0, 4).map((entry) => {
                  const isSos = entry.category === 'sos';
                  const isBat = entry.category === 'bateria';
                  return (
                    <div
                      key={entry.id}
                      className={`p-3 rounded-lg flex flex-col gap-1 ${
                        isSos
                          ? 'bg-error-container text-on-error-container shadow-sm'
                          : isBat
                          ? 'bg-surface-variant text-on-surface'
                          : 'bg-surface-container text-on-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            isSos
                              ? 'text-error'
                              : isBat
                              ? 'text-secondary'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          <span className="material-symbols-outlined text-sm">
                            {isSos
                              ? 'emergency'
                              : isBat
                              ? 'battery_alert'
                              : entry.category === 'gateway'
                              ? 'favorite'
                              : 'sync'}
                          </span>
                          <span className="tabular-nums">
                            {entry.time} · {entry.title}
                          </span>
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold uppercase whitespace-nowrap ${
                            isSos
                              ? 'bg-error text-on-error'
                              : 'bg-surface-container-high text-on-surface'
                          }`}
                        >
                          {entry.nodeId}
                        </span>
                      </div>

                      <p
                        className={`text-sm ${
                          isSos ? 'font-semibold' : ''
                        }`}
                      >
                        {entry.description}
                      </p>

                      <div className="flex items-center justify-between text-xs opacity-85 pt-0.5 tabular-nums">
                        <span>{entry.metaLeft}</span>
                        <span>{entry.metaCenter}</span>
                        <span>{entry.metaRight}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setActiveRoute('historial-de-eventos')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  <span>Abrir historial completo de auditoría</span>
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>

            {/* Controles Operativos Inmediatos */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col gap-3">
              <h3 className="font-display text-base font-semibold text-on-surface">
                Controles Operativos Inmediatos
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={testAcousticSiren}
                  className="p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-2 text-left text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-error">
                    campaign
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold truncate">
                      Probar Sirena
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      Acústica 110 dB
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    exportLogsCsv(liveLogs);
                    showToast(
                      'Reporte CSV de últimas 24h descargado',
                      'file_download',
                      'success'
                    );
                  }}
                  className="p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-2 text-left text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-secondary">
                    file_download
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold truncate">
                      Reporte Red
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      Exportar CSV 24h
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={syncRtcBroadcast}
                  className="p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-2 text-left text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-primary">
                    cell_merge
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold truncate">
                      Baliza Broadcast
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      Sincronizar RTC
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSimulationDrillOpen(true)}
                  className="p-3 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-2 text-left text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-surface-tint">
                    assignment_late
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold truncate">
                      Modo Simulacro
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      Test de Respuesta
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Simulación Info */}
            <div className="p-3.5 rounded-xl bg-surface-container-high flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-lg shrink-0 mt-0.5">
                info
              </span>
              <div className="flex flex-col">
                <span className="text-xs text-on-surface font-bold">
                  Simulación de Datos LoRa
                </span>
                <p className="text-xs text-on-surface-variant">
                  Entorno operativo para capacitación y supervisión de
                  guardaparques y brigadas de rescate en parques nacionales.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
