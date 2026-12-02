import React from 'react';
import { useControlCenter } from '../context/ControlCenterContext';

export const NodeTelemetryDrawer: React.FC = () => {
  const {
    nodes,
    inspectedNodeId,
    closeNodeDrawer,
    pingNode,
    restartNode,
    otaUpdateNode,
    createMaintenanceOrder,
    focusNodeOnMap,
    triggerStrobePing,
    setActiveRoute,
  } = useControlCenter();

  const node = nodes.find((n) => n.id === inspectedNodeId);
  if (!node) return null;

  const isSos = node.status === 'sos';
  const isOffline = node.status === 'sin-comunicacion';
  const isLowBattery = node.status === 'bateria-baja';

  return (
    <div
      aria-modal="true"
      role="dialog"
      aria-label={`Inspección de telemetría ${node.id}`}
      className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-xs flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeNodeDrawer();
      }}
    >
      <div className="w-full max-w-xl bg-surface-container-lowest h-full shadow-2xl flex flex-col overflow-y-auto custom-scrollbar">
        {/* Drawer Header */}
        <div
          className={`p-5 flex items-center justify-between ${
            isSos ? 'bg-error text-on-error' : 'bg-surface-container text-on-surface'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-sm ${
                isSos
                  ? 'bg-on-error/20 text-on-error'
                  : isOffline
                  ? 'bg-surface-container-highest text-outline'
                  : 'bg-primary text-on-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-xl ${
                  isSos ? 'animate-pulse' : ''
                }`}
              >
                {isSos
                  ? 'sos'
                  : node.type === 'repetidores'
                  ? 'cell_tower'
                  : 'router'}
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold">
                  Nodo {node.id}
                </span>
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded uppercase ${
                    isSos
                      ? 'bg-on-error text-error'
                      : isLowBattery
                      ? 'bg-secondary-container text-on-secondary-container'
                      : isOffline
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-tertiary-container text-tertiary-fixed'
                  }`}
                >
                  {isSos
                    ? 'ALERTA SOS'
                    : isLowBattery
                    ? 'BATERÍA BAJA'
                    : isOffline
                    ? 'SIN CONEXIÓN'
                    : 'EN LÍNEA'}
                </span>
              </div>
              <span
                className={`text-xs ${
                  isSos ? 'text-on-error/90' : 'text-on-surface-variant'
                }`}
              >
                {node.name} • {node.sector}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar panel de telemetría"
            onClick={closeNodeDrawer}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isSos
                ? 'hover:bg-on-error/20 text-on-error'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-5 flex flex-col gap-5 flex-1">
          {/* SOS Live Banner if SOS */}
          {isSos && (
            <div className="p-4 rounded-xl bg-error-container text-on-error-container flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="material-symbols-outlined">e911_emergency</span>
                <span>Pulsador de Emergencia Activado</span>
              </div>
              <p className="text-sm text-on-error-container">
                El interruptor antipánico de <strong>{node.id}</strong> fue
                accionado en {node.name}. El buzzer sonoro local y el flash
                estroboscópico están en ciclo activo de confirmación.
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    closeNodeDrawer();
                    setActiveRoute('gestion-de-emergencias');
                  }}
                  className="px-4 py-2 bg-error text-on-error rounded-lg text-xs font-bold hover:opacity-90 shadow-sm cursor-pointer"
                >
                  Gestionar Incidente
                </button>
                <button
                  type="button"
                  onClick={triggerStrobePing}
                  className="px-4 py-2 bg-surface text-error rounded-lg text-xs font-semibold hover:bg-surface-container cursor-pointer"
                >
                  Pulso Estroboscópico
                </button>
              </div>
            </div>
          )}

          {/* Real-time Sensor Grid */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
              Sensores Internos &amp; Batería
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  Voltaje LiFePO4
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  {isOffline ? '-- V' : `${node.voltageV.toFixed(2)} V`}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    node.batteryPct < 20 ? 'text-error' : 'text-secondary'
                  }`}
                >
                  Nivel: {isOffline ? 'N/D' : `${node.batteryPct}%`}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  Temp. Gabinete
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  {node.temperatureC} °C
                </span>
                <span className="text-[11px] text-on-tertiary-container font-semibold">
                  Dentro de rango
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  Humedad Interna
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  {node.humidityPct} % RH
                </span>
                <span className="text-[11px] text-on-tertiary-container font-semibold">
                  Sin condensación
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  Paquetes TX/RX
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  {node.packetsTxRx.toLocaleString('es-CL')}
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  0 drops en 24h
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  RSSI / SNR
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  {isOffline ? 'Sin Señal' : `${node.rssiDbm} dBm`}
                </span>
                <span className="text-[11px] text-secondary font-mono tabular-nums">
                  SNR: {node.snrDb > 0 ? `+${node.snrDb}` : node.snrDb} dB
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                <span className="text-xs text-on-surface-variant">
                  Frecuencia Tx
                </span>
                <span className="text-base font-bold text-primary mt-1 font-mono tabular-nums">
                  915.2 MHz
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  BW 125 / SF10
                </span>
              </div>
            </div>
          </div>

          {/* Device Metadata */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
              Metadatos del Dispositivo
            </span>
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-2 py-1 border-b border-surface-container">
                <span className="text-on-surface-variant text-xs font-semibold">
                  Firmware Instalado:
                </span>
                <span className="text-xs font-mono text-primary font-bold">
                  {node.firmware}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1 border-b border-surface-container">
                <span className="text-on-surface-variant text-xs font-semibold">
                  Dirección MAC BLE/WiFi:
                </span>
                <span className="text-xs font-mono text-on-surface">
                  {node.macAddress}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1 border-b border-surface-container">
                <span className="text-on-surface-variant text-xs font-semibold">
                  Coordenadas / Altitud:
                </span>
                <span className="text-xs font-mono text-on-surface tabular-nums">
                  {node.coordinates} ({node.altitudeM} msnm)
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1 border-b border-surface-container">
                <span className="text-on-surface-variant text-xs font-semibold">
                  Personal Técnico Asignado:
                </span>
                <div className="flex items-center gap-1 text-xs font-bold text-primary text-right">
                  <span className="material-symbols-outlined text-sm text-secondary">
                    engineering
                  </span>
                  <span>{node.technician}</span>
                </div>
              </div>
              <div className="flex justify-between gap-2 py-1">
                <span className="text-on-surface-variant text-xs font-semibold">
                  Próximo Recambio Preventivo:
                </span>
                <span className="text-xs text-on-surface font-medium">
                  {node.nextMaintenance}
                </span>
              </div>
            </div>
          </div>

          {/* LoRa Packet Stream */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
                Trazabilidad de Tráfico Reciente
              </span>
              <span className="text-xs text-on-surface-variant tabular-nums">
                {node.packetLogs.length} eventos registrados
              </span>
            </div>
            <div className="bg-primary text-on-primary rounded-xl p-4 font-mono text-xs flex flex-col gap-1.5 shadow-inner overflow-x-auto">
              {node.packetLogs.map((pkt, i) => (
                <div
                  key={`${pkt.timestamp}-${i}`}
                  className={
                    pkt.message.includes('SOS')
                      ? 'text-tertiary-fixed font-semibold'
                      : pkt.direction === 'downlink'
                      ? 'text-on-primary-container'
                      : 'text-primary-fixed-dim'
                  }
                >
                  [{pkt.timestamp}] {pkt.message}
                </div>
              ))}
            </div>
          </div>

          {/* Remote Maintenance Actions */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
              Acciones de Mantenimiento Remoto
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => pingNode(node.id)}
                className="px-4 py-2.5 bg-surface-container rounded-lg text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-secondary">
                  radar
                </span>
                <span>Enviar Ping Test</span>
              </button>
              <button
                type="button"
                onClick={() => restartNode(node.id)}
                className="px-4 py-2.5 bg-surface-container rounded-lg text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-secondary">
                  restart_alt
                </span>
                <span>Reiniciar Nodo ESP32</span>
              </button>
              <button
                type="button"
                onClick={() => otaUpdateNode(node.id)}
                className="px-4 py-2.5 bg-surface-container rounded-lg text-on-surface text-xs font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-secondary">
                  system_update_alt
                </span>
                <span>Actualizar OTA</span>
              </button>
              <button
                type="button"
                onClick={() => createMaintenanceOrder(node.id)}
                className="px-4 py-2.5 bg-surface-container rounded-lg text-error text-xs font-bold hover:bg-error-container hover:text-on-error-container transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">build</span>
                <span>Generar Orden Visita</span>
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-surface-container-low flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              const id = node.id;
              closeNodeDrawer();
              focusNodeOnMap(id);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">map</span>
            <span>Ubicar en Mapa de Cobertura</span>
          </button>
          <button
            type="button"
            onClick={closeNodeDrawer}
            className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Cerrar Inspección
          </button>
        </div>
      </div>
    </div>
  );
};
