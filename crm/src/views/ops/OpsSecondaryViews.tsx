import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const AlertasEmergenciaView: React.FC = () => {
  const { alerts, setActiveAlertId, navigateToOps, setSelectedNodeId } = useApp();

  return (
    <div className="flex flex-col w-full space-y-6">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <span className="font-mono text-[11px] uppercase text-error font-bold tracking-wider">
            Centro de Alertamiento Temprano LoRa
          </span>
          <h1 className="text-[24px] font-semibold text-primary">
            Cola de Alertas de Emergencia Activas
          </h1>
          <p className="text-[13px] text-on-surface-variant">
            Seleccione una alerta para abrir el expediente táctico de despacho y protocolo 911.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded bg-error text-on-error font-mono text-[12px] font-bold">
          {alerts.filter((a) => a.status !== 'Archivada').length} ACTIVAS EN TURNO
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {alerts.map((a) => (
          <div
            key={a.id}
            className="bg-surface-container-lowest rounded-xl shadow-sm p-5 relative overflow-hidden border border-outline-variant/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div
              className={`absolute left-0 top-0 bottom-0 w-2 ${
                a.status === 'Archivada'
                  ? 'bg-tertiary-container'
                  : a.priority.includes('Nivel 1')
                  ? 'bg-error'
                  : 'bg-secondary'
              }`}
            />
            <div className="pl-3 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[13px] font-bold text-error">{a.id}</span>
                <span className="font-mono text-[12px] bg-secondary-fixed/50 text-on-secondary-fixed px-2 py-0.5 rounded font-semibold">
                  {a.incidentId}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                    a.status === 'Archivada'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : a.priority.includes('Nivel 1')
                      ? 'bg-error text-on-error'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {a.status === 'Archivada' ? 'Archivada' : a.priority}
                </span>
              </div>
              <h2 className="text-[17px] font-bold text-primary">{a.title}</h2>
              <div className="flex flex-wrap items-center gap-4 text-[12px] text-on-surface-variant">
                <span>
                  Nodo: <strong className="font-mono text-primary">{a.nodeId}</strong> ({a.location})
                </span>
                <span className="font-mono">
                  RF: {a.rssi} · SNR {a.snr}
                </span>
                <span>{a.triggeredAt}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-3 lg:pl-0 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId(a.nodeId);
                  navigateToOps('mapa-de-cobertura');
                }}
                className="px-3 py-2 rounded bg-surface-container text-on-surface text-[12px] font-semibold hover:bg-surface-container-high cursor-pointer"
              >
                Ubicar en Mapa
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveAlertId(a.id);
                  navigateToOps('gestion-de-incidentes');
                }}
                className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold hover:bg-primary-container cursor-pointer"
              >
                Abrir Despacho
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HistorialEventosView: React.FC = () => {
  const { packetLogs, downloadCsv } = useApp();
  const [query, setQuery] = useState('');

  const filtered = packetLogs.filter(
    (p) =>
      p.nodeId.toLowerCase().includes(query.toLowerCase()) ||
      p.location.toLowerCase().includes(query.toLowerCase()) ||
      p.packetType.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <h1 className="text-[22px] font-semibold text-primary">
            Historial de Eventos y Tramas LoRa Decodificadas
          </h1>
          <p className="text-[13px] text-on-surface-variant">
            Auditoría cronológica completa de paquetes recibidos por Gateway Central GW-01.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ID, zona o tipo..."
            className="px-3 py-2 bg-surface-container-low rounded text-[12px] focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'historial_eventos_lora.csv',
                ['Hora', 'Nodo', 'Ubicación', 'Tipo', 'Payload', 'RSSI', 'SNR', 'Estado'],
                filtered.map((p) => [
                  p.time,
                  p.nodeId,
                  p.location,
                  p.packetType,
                  p.payload,
                  p.rssi,
                  p.snr,
                  p.statusLabel,
                ])
              )
            }
            className="px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden border border-outline-variant/15">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-primary-container text-on-primary text-[12px] uppercase">
              <tr>
                <th className="py-3 px-4">Hora</th>
                <th className="py-3 px-4">Dispositivo</th>
                <th className="py-3 px-4">Paquete</th>
                <th className="py-3 px-4">Payload</th>
                <th className="py-3 px-4">RSSI / SNR</th>
                <th className="py-3 px-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[13px]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low">
                  <td className="py-3 px-4 font-mono tabular-nums">{p.time}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-primary">{p.nodeId}</span>
                    <span className="block text-[12px] text-on-surface-variant">{p.location}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] font-semibold">{p.packetType}</td>
                  <td className="py-3 px-4 font-mono text-[12px] text-on-surface-variant">
                    {p.payload}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] tabular-nums">
                    {p.rssi} dBm · {p.snr}
                  </td>
                  <td className="py-3 px-4 text-[12px] font-semibold">{p.statusLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const UsuariosOperadoresView: React.FC = () => {
  const { showToast } = useApp();
  const operators = [
    {
      name: 'Ing. Sofía Morales',
      role: 'Operador de Guardia / Despacho 911',
      shift: 'Turno Matutino (06:00 - 14:00)',
      radio: 'VHF Ch.1 • Base Alfa',
      status: 'En Servicio',
    },
    {
      name: 'Inspector R. Cárdenas',
      role: 'Comandante Brigada Forestal Móvil 2',
      shift: 'Despliegue Activo Sendero Los Robles',
      radio: 'VHF Ch.4 • Móvil 02',
      status: 'En Terreno',
    },
    {
      name: 'Lic. Roberto Sánchez',
      role: 'Administrador CRM & Soporte Nivel 2',
      shift: 'Jornada Central (08:00 - 17:00)',
      radio: 'Ext. 101 • Consola CRM',
      status: 'En Servicio',
    },
    {
      name: 'Téc. J. Valladares',
      role: 'Especialista Hardware ESP32 / LoRa',
      shift: 'Mantenimiento Preventivo Ruta B',
      radio: 'VHF Ch.2 • Unidad Taller',
      status: 'En Ruta',
    },
  ];

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex items-center justify-between border border-outline-variant/15">
        <div>
          <h1 className="text-[22px] font-semibold text-primary">
            Usuarios, Operadores y Unidades de Respuesta
          </h1>
          <p className="text-[13px] text-on-surface-variant">
            Personal autorizado en sala de despacho 911 y cuadrillas en campo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => showToast('badge', 'Lista de guardia verificada con central VHF.')}
          className="px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold cursor-pointer"
        >
          Verificar Pase de Lista
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {operators.map((op) => (
          <div
            key={op.name}
            className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex items-start justify-between border border-outline-variant/15"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold">
                <span className="material-symbols-outlined">badge</span>
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-primary">{op.name}</h2>
                <p className="text-[12px] text-on-surface-variant">{op.role}</p>
                <p className="font-mono text-[11px] text-secondary mt-1.5">{op.shift}</p>
                <p className="font-mono text-[11px] text-on-surface-variant">{op.radio}</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-tertiary-fixed/40 text-on-tertiary-fixed-variant text-[11px] font-bold">
              {op.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ConfiguracionSistemaView: React.FC = () => {
  const { highContrast, setHighContrast, showToast } = useApp();
  const [freq, setFreq] = useState('915.00 MHz (US915 / CH_01)');
  const [sf, setSf] = useState('SF10 (Alcance Extendido)');
  const [battThr, setBattThr] = useState('20');

  return (
    <div className="flex flex-col w-full space-y-5 max-w-4xl">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/15">
        <h1 className="text-[22px] font-semibold text-primary">
          Configuración de Red LoRa y Parámetros de Consola
        </h1>
        <p className="text-[13px] text-on-surface-variant">
          Parámetros RF del Gateway Central GW-01, umbrales de alerta y accesibilidad visual.
        </p>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm space-y-5 border border-outline-variant/15">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[12px] font-semibold text-primary block mb-1">
              Banda y Canal LoRa Central
            </label>
            <select
              value={freq}
              onChange={(e) => setFreq(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded text-[13px]"
            >
              <option>915.00 MHz (US915 / CH_01)</option>
              <option>915.20 MHz (US915 / CH_02)</option>
              <option>923.00 MHz (AS923)</option>
            </select>
          </div>
          <div>
            <label className="text-[12px] font-semibold text-primary block mb-1">
              Spreading Factor Predeterminado
            </label>
            <select
              value={sf}
              onChange={(e) => setSf(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded text-[13px]"
            >
              <option>SF10 (Alcance Extendido)</option>
              <option>SF9 (Balanceado)</option>
              <option>SF12 (Máxima Penetración Boscosa)</option>
            </select>
          </div>
          <div>
            <label className="text-[12px] font-semibold text-primary block mb-1">
              Umbral Alerta Batería Baja (%)
            </label>
            <input
              type="number"
              value={battThr}
              onChange={(e) => setBattThr(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded text-[13px] font-mono"
            />
          </div>
          <div className="flex items-center justify-between p-3 bg-surface-container-low rounded">
            <div>
              <span className="text-[13px] font-semibold text-primary block">
                Modo Alto Contraste (WCAG AAA)
              </span>
              <span className="text-[11px] text-on-surface-variant">
                Refuerza bordes y contraste tipográfico en sala de control
              </span>
            </div>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="w-5 h-5 accent-secondary cursor-pointer"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              showToast('tune', `Parámetros guardados: ${freq} · ${sf} · Umbral ${battThr}%.`)
            }
            className="px-5 py-2.5 bg-secondary text-on-secondary rounded text-[13px] font-semibold cursor-pointer"
          >
            Guardar Configuración RF
          </button>
        </div>
      </div>
    </div>
  );
};
