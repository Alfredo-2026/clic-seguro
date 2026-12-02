import React, { useState } from 'react';
import { ASSET_IMAGES } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';

export const ModalsAndToast: React.FC = () => {
  const {
    toast,
    nodes,
    simulationDrillOpen,
    setSimulationDrillOpen,
    triggerSosDrill,
    rssiModalOpen,
    setRssiModalOpen,
    config,
    setConfig,
    showToast,
    isLocked,
    unlockSession,
  } = useControlCenter();

  const [drillNodeId, setDrillNodeId] = useState('CS-002');
  const [rssiWarn, setRssiWarn] = useState(config.rssiWarningThreshold);
  const [rssiCrit, setRssiCrit] = useState(config.rssiCriticalThreshold);
  const [batWarn, setBatWarn] = useState(config.batteryWarningPct);
  const [pinInput, setPinInput] = useState('2480');

  const emitterNodes = nodes.filter((n) => n.type === 'emisores');

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig((prev) => ({
      ...prev,
      rssiWarningThreshold: rssiWarn,
      rssiCriticalThreshold: rssiCrit,
      batteryWarningPct: batWarn,
    }));
    setRssiModalOpen(false);
    showToast(
      `Umbrales actualizados: RSSI Crítico ${rssiCrit} dBm · Bat < ${batWarn}%`,
      'tune',
      'success'
    );
  };

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 transition-all duration-200 ${
            toast.variant === 'error'
              ? 'bg-error text-on-error'
              : 'bg-primary text-on-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-xl ${
              toast.variant === 'error' ? 'text-on-error' : 'text-tertiary-fixed'
            }`}
          >
            {toast.icon}
          </span>
          <span className="text-xs font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Modo Simulacro / Pánico Rápido Modal */}
      {simulationDrillOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Simulador de Emergencia SOS"
          className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSimulationDrillOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-error text-on-error px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-2xl">
                  assignment_late
                </span>
                <div>
                  <h2 className="font-display text-base font-bold">
                    Simulacro de Emergencia SOS
                  </h2>
                  <p className="text-xs text-on-error/90">
                    Capacitación de Guardaparques y Brigadas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSimulationDrillOpen(false)}
                className="p-1 rounded-lg hover:bg-on-error/20 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-sm text-on-surface-variant">
                Seleccione un nodo emisor en el Parque Nacional para simular una
                activación física de botón de pánico LoRa (915 MHz) y probar los
                tiempos de respuesta de la consola.
              </p>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="drill-node-select"
                  className="text-xs font-bold text-on-surface"
                >
                  Nodo Emisor de Origen:
                </label>
                <select
                  id="drill-node-select"
                  value={drillNodeId}
                  onChange={(e) => setDrillNodeId(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface focus:outline-2 focus:outline-secondary"
                >
                  {emitterNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id} — {n.name} ({n.sector})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSimulationDrillOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => triggerSosDrill(drillNodeId)}
                  className="px-4 py-2 rounded-lg bg-error text-on-error text-xs font-bold hover:opacity-95 shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    e911_emergency
                  </span>
                  <span>Activar Simulacro SOS</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Umbrales RSSI Modal */}
      {rssiModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Configuración de Umbrales RSSI"
          className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRssiModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveThresholds}
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-primary text-on-primary px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed">
                  tune
                </span>
                <h2 className="font-display text-base font-bold">
                  Umbrales de Alerta RF y Batería
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRssiModalOpen(false)}
                className="p-1 rounded-lg hover:bg-on-primary/15 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-on-surface flex justify-between">
                  <span>Umbral Preventivo RSSI</span>
                  <span className="font-mono text-secondary tabular-nums">
                    {rssiWarn} dBm
                  </span>
                </label>
                <input
                  type="range"
                  min={-115}
                  max={-80}
                  value={rssiWarn}
                  onChange={(e) => setRssiWarn(Number(e.target.value))}
                  className="accent-secondary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-on-surface flex justify-between">
                  <span>Umbral Crítico RSSI</span>
                  <span className="font-mono text-error tabular-nums">
                    {rssiCrit} dBm
                  </span>
                </label>
                <input
                  type="range"
                  min={-125}
                  max={-100}
                  value={rssiCrit}
                  onChange={(e) => setRssiCrit(Number(e.target.value))}
                  className="accent-error"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-on-surface flex justify-between">
                  <span>Advertencia Batería Baja</span>
                  <span className="font-mono text-secondary tabular-nums">
                    &lt; {batWarn}%
                  </span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={35}
                  value={batWarn}
                  onChange={(e) => setBatWarn(Number(e.target.value))}
                  className="accent-secondary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRssiModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
                >
                  Guardar Umbrales
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Operator Session Lock / Login Screen */}
      {isLocked && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inicio de Sesión de Operador"
          className="fixed inset-0 z-50 bg-primary/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-surface-container-lowest rounded-2xl shadow-2xl p-6 flex flex-col items-center text-center gap-4">
            <img
              src={ASSET_IMAGES.operatorAvatar}
              alt="Valeria Morales"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover ring-4 ring-primary-fixed"
            />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                Consola Bloqueada · Turno Activo
              </span>
              <h2 className="font-display text-lg font-bold text-primary mt-0.5">
                Valeria Morales
              </h2>
              <p className="text-xs text-on-surface-variant">
                Operadora de Emergencias (Nivel 2) · Nodo Central #01
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                unlockSession();
              }}
              className="w-full flex flex-col gap-3"
            >
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN de operadora"
                aria-label="PIN de operadora"
                className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-center font-mono text-sm text-on-surface focus:outline-2 focus:outline-secondary"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors cursor-pointer"
              >
                Reanudar Turno en Consola
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
