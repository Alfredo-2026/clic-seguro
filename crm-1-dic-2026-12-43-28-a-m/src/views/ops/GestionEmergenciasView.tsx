import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { DESIGN_ASSETS } from '../../data/clicSeguroData';
import { ResilientImage } from '../../components/ui/ResilientImage';

export const GestionEmergenciasView: React.FC = () => {
  const {
    alerts,
    activeAlertId,
    advanceAlertPhase,
    escalateAlertTo911,
    archiveAlert,
    dispatchTimeline,
    addDispatchLog,
    navigateToOps,
    setSelectedNodeId,
    showToast,
  } = useApp();

  const alert = alerts.find((a) => a.id === activeAlertId) || alerts[0];

  const [elapsedSeconds, setElapsedSeconds] = useState(32 * 60 + 45);
  const [notes, setNotes] = useState('');
  const [assignedUnit, setAssignedUnit] = useState('Guardia Forestal Móvil 2 (Inspector Cárdenas)');
  const [statusType, setStatusType] = useState('Radiofrecuencia / Comunicación');
  const [requireAirSupport, setRequireAirSupport] = useState(false);

  // Modals
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [checkRescue, setCheckRescue] = useState(false);
  const [checkReset, setCheckReset] = useState(false);
  const [checkMedical, setCheckMedical] = useState(false);
  const [resolutionType, setResolutionType] = useState(
    'Rescate Exitoso - Lesiones Leves Atendidas'
  );

  useEffect(() => {
    if (alert.status === 'Archivada') return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [alert.status]);

  const formatTime = (total: number) => {
    const h = String(Math.floor(total / 3600)).padStart(2, '0');
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleAppendLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    const nowStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    addDispatchLog({
      time: nowStr,
      tag: statusType,
      title: `${assignedUnit}: ${notes.trim()}`,
      detail: requireAirSupport
        ? 'Solicitado apoyo de ambulancia de soporte vital / helitransporte en paralelo.'
        : 'Actualización registrada con sello temporal auditable 911.',
      variant: 'active',
    });
    setNotes('');
    setRequireAirSupport(false);
    showToast('check_circle', 'Novedad agregada a la bitácora operativa con sello temporal.');
  };

  const handleCopyCoords = () => {
    navigator.clipboard?.writeText(alert.coords);
    showToast('content_copy', `Coordenadas ${alert.coords} copiadas al portapapeles.`);
  };

  const steps = [
    { step: 1, title: '1. Alerta Recibida', time: '10:35:12 AM', sub: 'Gateway Central', icon: 'check_circle' },
    { step: 2, title: '2. Verificación Operador', time: '10:37:00 AM', sub: 'Ing. S. Morales', icon: 'verified_user' },
    { step: 3, title: '3. Despacho Brigada', time: '10:40:15 AM', sub: 'Cruz Roja + Forestal', icon: 'directions_run' },
    { step: 4, title: '4. Llegada a Coordenadas', time: 'ETA: 11:15 AM', sub: 'Pendiente arribo', icon: 'pin_drop' },
    { step: 5, title: '5. Cierre Expediente', time: '--:--:--', sub: 'Requiere evaluación', icon: 'task' },
  ];

  const canArchive = checkRescue && checkReset && checkMedical;

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* ENCABEZADO DE EMERGENCIA EN CURSO */}
      <div className="bg-surface-container-lowest rounded-xl shadow-md p-5 lg:p-6 relative overflow-hidden border border-outline-variant/15">
        <div
          className={`absolute left-0 top-0 bottom-0 w-2 ${
            alert.status === 'Archivada' ? 'bg-tertiary-container' : 'bg-error'
          }`}
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pl-2">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[13px] text-secondary font-bold tracking-tight bg-secondary-fixed/50 px-2.5 py-0.5 rounded">
                {alert.incidentId}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  alert.status === 'Archivada'
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : 'bg-error text-on-error animate-pulse'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">e911_emergency</span>
                {alert.status === 'Archivada' ? 'EXPEDIENTE ARCHIVADO' : alert.priority}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[14px] text-tertiary-container">
                  radio_button_checked
                </span>
                Canal LoRa 915 MHz • Mesh Activo
              </span>
              {alert.escalatedTo911 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-primary text-on-primary text-[11px] font-bold">
                  <span className="material-symbols-outlined text-[14px]">satellite_alt</span>
                  911 Provincial Enlazado
                </span>
              )}
            </div>

            <h1 className="text-[22px] lg:text-[24px] font-semibold text-primary tracking-tight">
              {alert.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-on-surface-variant text-[12px]">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-primary">schedule</span>
                Activación: <strong className="text-on-surface">{alert.triggeredAt}</strong>
              </span>
              <span className="text-outline-variant">•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-secondary">timer</span>
                Tiempo Transcurrido:{' '}
                <span className="font-mono text-[12px] font-bold text-error tabular-nums">
                  {formatTime(elapsedSeconds)}
                </span>
              </span>
              <span className="text-outline-variant">•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-primary">
                  person_check
                </span>
                Operador Responsable:{' '}
                <span className="text-on-surface font-medium">{alert.operator}</span>
              </span>
            </div>
          </div>

          {/* SLA indicator */}
          <div className="flex items-center gap-3 bg-surface-container-low p-3 rounded-lg shrink-0">
            <div className="flex flex-col items-end pr-2">
              <span className="text-[11px] font-bold uppercase text-on-surface-variant">
                SLA Respuesta Rural
              </span>
              <span className="font-mono text-[13px] font-bold text-tertiary-container">
                {alert.slaStatus}
              </span>
            </div>
            <div className="w-12 h-12 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-[15px] font-bold shadow-sm tabular-nums">
              {alert.slaMinutes}
            </div>
          </div>
        </div>
      </div>

      {/* STEPPER VISUAL DEL PROTOCOLO DE ATENCIÓN (IHC) */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-5 lg:p-6 border border-outline-variant/15">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[22px]">alt_route</span>
            <span className="text-[13px] font-semibold text-primary uppercase tracking-wide">
              Protocolo Unificado de Respuesta a Emergencias LoRa (IHC-ISO 9241)
            </span>
          </div>
          <span className="font-mono text-[11px] text-on-surface-variant bg-surface-container px-2.5 py-1 rounded">
            Fase {alert.currentPhase} de 5 {alert.status === 'Archivada' ? 'completada' : 'en progreso'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {steps.map((s) => {
            const done = s.step < alert.currentPhase || alert.status === 'Archivada';
            const current = s.step === alert.currentPhase && alert.status !== 'Archivada';
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  if (s.step < 5) advanceAlertPhase(alert.id, s.step);
                  else setCloseModalOpen(true);
                }}
                className={`flex flex-col items-center text-center p-3 rounded-lg transition-all cursor-pointer ${
                  current
                    ? 'bg-secondary-fixed/35 ring-1 ring-secondary/40'
                    : done
                    ? 'bg-surface-container-low hover:bg-surface-container'
                    : 'bg-surface-container opacity-65 hover:opacity-90'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 shadow-sm ${
                    done
                      ? 'bg-tertiary-container text-tertiary-fixed'
                      : current
                      ? 'bg-secondary text-on-secondary shadow-md'
                      : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                </div>
                <span className="text-[12px] text-on-surface font-semibold">{s.title}</span>
                <span
                  className={`font-mono text-[11px] mt-0.5 tabular-nums ${
                    current ? 'text-secondary font-bold' : 'text-on-surface-variant'
                  }`}
                >
                  {s.time}
                </span>
                <span
                  className={`text-[11px] mt-1.5 font-semibold ${
                    current
                      ? 'bg-secondary-fixed text-on-secondary-container px-2 py-0.5 rounded'
                      : done
                      ? 'text-tertiary-container'
                      : 'text-outline'
                  }`}
                >
                  {s.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BENTO PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA IZQUIERDA (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-5 lg:p-6 space-y-4 border border-outline-variant/15">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  settings_input_antenna
                </span>
                <h2 className="text-[16px] font-semibold text-primary">
                  Origen Técnico de Transmisión
                </h2>
              </div>
              <span className="font-mono text-[11px] text-on-secondary-fixed bg-secondary-fixed px-2 py-0.5 rounded font-semibold">
                HARDWARE VALIDADO
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-start justify-between p-3 rounded bg-surface-container-low">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Nodo Emisor
                  </span>
                  <p className="text-[16px] text-primary font-bold font-mono">{alert.nodeId}</p>
                  <p className="text-[12px] text-on-surface">{alert.nodeHardware}</p>
                  <p className="text-[11px] text-secondary font-semibold">{alert.nodePost}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-tertiary-fixed text-on-tertiary-fixed rounded font-mono text-[11px] font-semibold">
                    <span className="material-symbols-outlined text-[13px]">
                      battery_charging_full
                    </span>
                    94% (4.1V)
                  </span>
                  <span className="font-mono text-[11px] text-outline">Batería LiPo Solar</span>
                </div>
              </div>

              <div className="p-3 rounded bg-surface-container-low space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Geolocalización GNSS Fija
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCoords}
                    className="text-secondary hover:text-primary text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">content_copy</span>{' '}
                    Copiar
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-[20px]">
                    location_on
                  </span>
                  <div>
                    <p className="font-mono text-[13px] text-primary font-bold">{alert.coords}</p>
                    <p className="text-[12px] text-on-surface-variant">
                      {alert.location} ({alert.altitude})
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mesh Topology Trace */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase text-on-surface-variant font-bold">
                  Ruta Mesh LoRa (Multi-Hop)
                </span>
                <span className="font-mono text-[11px] text-tertiary-container font-semibold">
                  0 Paquetes Perdidos
                </span>
              </div>
              <div className="p-3 rounded bg-surface-container-low space-y-2.5">
                <div className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-mono text-[11px] flex items-center justify-center font-bold">
                      1
                    </span>
                    <div>
                      <p className="text-[12px] text-on-surface font-semibold">
                        Salto 1: CS-002 → CS-005
                      </p>
                      <p className="font-mono text-[11px] text-on-surface-variant">
                        Distancia: 920m • SF9 / BW 125kHz
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[11px] text-tertiary-container font-bold bg-tertiary-fixed px-2 py-0.5 rounded">
                      SNR +8 dB
                    </span>
                    <p className="font-mono text-[11px] text-outline mt-0.5">RSSI -82 dBm</p>
                  </div>
                </div>
                <div className="h-px bg-outline-variant/40" />
                <div className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-secondary text-on-secondary font-mono text-[11px] flex items-center justify-center font-bold">
                      2
                    </span>
                    <div>
                      <p className="text-[12px] text-on-surface font-semibold">
                        Salto 2: CS-005 → Base Central
                      </p>
                      <p className="font-mono text-[11px] text-on-surface-variant">
                        Distancia: 2.4km • Retransmisión repetidor
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[11px] text-tertiary-container font-bold bg-tertiary-fixed px-2 py-0.5 rounded">
                      SNR +6 dB
                    </span>
                    <p className="font-mono text-[11px] text-outline mt-0.5">RSSI -89 dBm</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tactical Ground Access Map Card */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase text-on-surface-variant font-bold">
                  Acceso Terrestre Táctico
                </span>
                <span className="text-[11px] text-secondary font-semibold">
                  Ruta Más Rápida (4x4 + A Pie)
                </span>
              </div>
              <div className="relative rounded-lg overflow-hidden shadow-sm h-44">
                <ResilientImage
                  src={DESIGN_ASSETS.trailMapUrl}
                  alt="Mapa táctico de acceso Sendero Los Robles"
                  className="w-full h-full object-cover"
                  fallbackType="terrain"
                  fallbackLabel="Acceso Caseta Norte — Sendero Los Robles"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-on-primary bg-primary-container/90 backdrop-blur-xs p-2 rounded">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-tertiary-fixed">
                      navigation
                    </span>
                    <div>
                      <p className="text-[11px] font-bold text-on-primary">
                        Acceso por Caseta Norte
                      </p>
                      <p className="font-mono text-[10px] text-on-primary-container">
                        12 min vehículo 4x4 + 8 min caminata
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNodeId(alert.nodeId);
                      navigateToOps('mapa-de-cobertura');
                    }}
                    className="px-2.5 py-1 rounded bg-secondary text-on-secondary text-[11px] font-semibold hover:bg-secondary/90 cursor-pointer"
                  >
                    Ampliar GIS
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active Field Resources */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 space-y-3 border border-outline-variant/15">
            <h3 className="text-[13px] font-bold text-primary uppercase">
              Recursos Activos en Terreno
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded bg-surface-container-low">
                <div className="flex items-center gap-1.5 text-primary mb-1">
                  <span className="material-symbols-outlined text-[18px] text-secondary">
                    local_shipping
                  </span>
                  <span className="text-[12px] font-semibold">Móvil Guardaparques 2</span>
                </div>
                <p className="font-mono text-[11px] text-on-surface-variant">
                  2 Efectivos • Radio VHF Ch.4
                </p>
                <p className="text-[11px] text-tertiary-container font-semibold mt-1">
                  En tránsito (1.2 km)
                </p>
              </div>
              <div className="p-3 rounded bg-surface-container-low">
                <div className="flex items-center gap-1.5 text-primary mb-1">
                  <span className="material-symbols-outlined text-[18px] text-error">
                    medical_services
                  </span>
                  <span className="text-[12px] font-semibold">Ambulancia Cruz Roja</span>
                </div>
                <p className="font-mono text-[11px] text-on-surface-variant">Paramédico Nivel II</p>
                <p className="text-[11px] text-secondary font-semibold mt-1">
                  Standby en Puesto 1
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          {/* Dispatch Timeline */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-5 lg:p-6 space-y-4 border border-outline-variant/15">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  history
                </span>
                <h2 className="text-[16px] font-semibold text-primary">
                  Bitácora Oficial de Despacho y Trazabilidad
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant bg-surface-container-high px-2.5 py-0.5 rounded">
                Auditable 911
              </span>
            </div>

            <div className="space-y-4 relative pl-7 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-highest">
              {dispatchTimeline.map((item) => {
                const iconMap = {
                  error: { icon: 'warning', bg: 'bg-error text-on-error', timeColor: 'text-error' },
                  secondary: {
                    icon: 'support_agent',
                    bg: 'bg-secondary text-on-secondary',
                    timeColor: 'text-secondary',
                  },
                  tertiary: {
                    icon: 'cell_tower',
                    bg: 'bg-tertiary-container text-tertiary-fixed',
                    timeColor: 'text-tertiary-container',
                  },
                  active: {
                    icon: 'directions_car',
                    bg: 'bg-secondary-fixed text-on-secondary-fixed',
                    timeColor: 'text-secondary',
                  },
                }[item.variant];
                return (
                  <div key={item.id} className="relative">
                    <div
                      className={`absolute -left-[26px] top-1 w-6 h-6 rounded-full flex items-center justify-center shadow-sm ${iconMap.bg}`}
                    >
                      <span className="material-symbols-outlined text-[14px]">{iconMap.icon}</span>
                    </div>
                    <div
                      className={`p-3 rounded-lg space-y-1 ${
                        item.variant === 'active'
                          ? 'bg-secondary-fixed/20'
                          : 'bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[13px] font-bold tabular-nums ${iconMap.timeColor}`}
                        >
                          {item.time}
                        </span>
                        <span
                          className={`font-mono text-[11px] px-2 py-0.5 rounded ${
                            item.variant === 'active'
                              ? 'bg-secondary text-on-secondary font-semibold'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-[13px] text-primary font-medium">{item.title}</p>
                      <p className="text-[12px] text-on-surface-variant">{item.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Register New Action Form */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-5 lg:p-6 space-y-4 border border-outline-variant/15">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">post_add</span>
              <h2 className="text-[16px] font-semibold text-primary">
                Registrar Novedad / Actualización en Expediente
              </h2>
            </div>

            <form className="space-y-4" onSubmit={handleAppendLog}>
              <div className="space-y-1">
                <label className="text-[12px] font-semibold text-primary block" htmlFor="log-notes">
                  Notas Tácticas y Observaciones del Operador <span className="text-error">*</span>
                </label>
                <textarea
                  id="log-notes"
                  required
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Escriba los detalles reportados por la unidad de campo o novedad confirmada..."
                  className="w-full rounded bg-surface-container-low text-on-surface p-3 text-[13px] focus:outline-none focus:bg-surface-container transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-primary block">
                    Unidad / Grupo Asignado
                  </label>
                  <select
                    value={assignedUnit}
                    onChange={(e) => setAssignedUnit(e.target.value)}
                    className="w-full rounded bg-surface-container-low text-on-surface p-2.5 text-[13px] focus:outline-none"
                  >
                    <option>Guardia Forestal Móvil 2 (Inspector Cárdenas)</option>
                    <option>Cruz Roja Seccional Montaña (Ambulancia 03)</option>
                    <option>Patrulla Defensa Civil - Grupo Rescate</option>
                    <option>Guía Local Voluntario - Zona Los Robles</option>
                    <option>Comando Conjunto Policía Rural</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-primary block">
                    Clasificación de la Novedad
                  </label>
                  <select
                    value={statusType}
                    onChange={(e) => setStatusType(e.target.value)}
                    className="w-full rounded bg-surface-container-low text-on-surface p-2.5 text-[13px] focus:outline-none"
                  >
                    <option value="Comunicación Radial Confirmada">
                      Comunicación Radial Confirmada
                    </option>
                    <option value="Avance de Brigada">Avance de Brigada</option>
                    <option value="Contacto Visual con Víctima">Contacto Visual con Víctima</option>
                    <option value="Primeros Auxilios Aplicados">Primeros Auxilios Aplicados</option>
                    <option value="Evacuación en Proceso">Evacuación en Proceso</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-surface-container-low">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={requireAirSupport}
                    onChange={(e) => setRequireAirSupport(e.target.checked)}
                    className="w-4 h-4 rounded accent-secondary"
                  />
                  <div className="flex flex-col">
                    <span className="text-[12px] text-primary font-semibold">
                      Requiere ambulancia de soporte vital o apoyo aéreo (Helitransporte)
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      Notifica en paralelo a la central de tráfico aéreo y servicios médicos de emergencia
                    </span>
                  </div>
                </label>
                <span className="material-symbols-outlined text-secondary text-[24px]">
                  helicopter
                </span>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded bg-secondary text-on-secondary text-[13px] font-semibold hover:bg-secondary/90 transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  Guardar Actualización en Bitácora
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE ACCIONES CRÍTICAS */}
      <div className="bg-surface-container-lowest rounded-xl shadow-md p-5 lg:p-6 flex flex-col md:flex-row items-center justify-between gap-4 border border-outline-variant/15 no-print">
        <div className="space-y-0.5 text-center md:text-left">
          <h3 className="text-[16px] font-semibold text-primary">
            Acciones Críticas del Expediente Operativo
          </h3>
          <p className="text-[12px] text-on-surface-variant">
            Las operaciones de cierre o escalamiento afectan el flujo de despacho activo y quedan auditadas bajo firma digital.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              showToast('print', 'Generando documento oficial de cierre y trazabilidad PDF...');
              setTimeout(() => window.print(), 400);
            }}
            className="px-4 py-2.5 rounded bg-surface-container text-on-surface text-[13px] font-semibold hover:bg-surface-container-high transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">print</span>
            Imprimir Reporte Oficial (PDF)
          </button>
          <button
            type="button"
            onClick={() => setEscalateModalOpen(true)}
            className="px-4 py-2.5 rounded bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary-fixed">
              cell_tower
            </span>
            Escalar a Centro 911 Provincial
          </button>
          <button
            type="button"
            onClick={() => setCloseModalOpen(true)}
            className="px-4 py-2.5 rounded bg-error text-on-error text-[13px] font-semibold hover:bg-error/90 transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">lock_reset</span>
            Cerrar y Archivar Incidente
          </button>
        </div>
      </div>

      {/* MODAL 1: CIERRE DE EXPEDIENTE ISO 9241 */}
      {closeModalOpen && (
        <div className="fixed inset-0 bg-primary/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-error">
              <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">warning</span>
              </div>
              <div>
                <h4 className="text-[16px] font-bold text-primary">
                  Confirmar Cierre de Expediente
                </h4>
                <span className="text-[11px] text-error font-semibold">
                  ACCIÓN IRREVERSIBLE • PROTOCOLO ISO 9241
                </span>
              </div>
            </div>
            <p className="text-[13px] text-on-surface">
              Está a punto de dar por concluida la atención de emergencia para el incidente{' '}
              <strong className="text-primary">{alert.incidentId}</strong>. Verifique los siguientes
              requisitos:
            </p>
            <div className="space-y-2 bg-surface-container-low p-3 rounded text-[12px]">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={checkRescue}
                  onChange={(e) => setCheckRescue(e.target.checked)}
                  className="w-4 h-4 rounded accent-secondary"
                />
                <span>La brigada confirmó rescate y asistencia total de los afectados.</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={checkReset}
                  onChange={(e) => setCheckReset(e.target.checked)}
                  className="w-4 h-4 rounded accent-secondary"
                />
                <span>
                  El botón de pánico físico en {alert.nodeId} fue rearmado a modo reposo.
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={checkMedical}
                  onChange={(e) => setCheckMedical(e.target.checked)}
                  className="w-4 h-4 rounded accent-secondary"
                />
                <span>Parte médico y balance operativo anexados a la bitácora.</span>
              </label>
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-primary block">
                Resolución Final del Incidente <span className="text-error">*</span>
              </label>
              <select
                value={resolutionType}
                onChange={(e) => setResolutionType(e.target.value)}
                className="w-full rounded bg-surface-container text-on-surface p-2.5 text-[13px] focus:outline-none"
              >
                <option>Rescate Exitoso - Lesiones Leves Atendidas</option>
                <option>Evacuación Médica Hospitalaria Completada</option>
                <option>Localización y Acompañamiento sin Daños</option>
                <option>Falsa Alarma Verificada en Terreno</option>
              </select>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCloseModalOpen(false)}
                className="px-4 py-2 rounded bg-surface-container-high text-on-surface text-[12px] font-semibold hover:bg-surface-container-highest"
              >
                Cancelar y Volver al Caso
              </button>
              <button
                type="button"
                disabled={!canArchive}
                onClick={() => {
                  archiveAlert(alert.id, resolutionType);
                  setCloseModalOpen(false);
                }}
                className={`px-4 py-2 rounded bg-error text-on-error text-[12px] font-semibold flex items-center gap-1 transition-all ${
                  canArchive ? 'cursor-pointer hover:opacity-90' : 'opacity-40 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Confirmar y Archivar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ESCALAMIENTO 911 */}
      {escalateModalOpen && (
        <div className="fixed inset-0 bg-primary/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-secondary">
              <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">satellite_alt</span>
              </div>
              <div>
                <h4 className="text-[16px] font-bold text-primary">Interconexión 911 Provincial</h4>
                <span className="text-[11px] text-on-surface-variant">
                  ENLACE TÁCTICO DE SEGURIDAD PÚBLICA
                </span>
              </div>
            </div>
            <p className="text-[13px] text-on-surface">
              Se transmitirá la telemetría completa de este incidente ({alert.incidentId}),
              coordenadas GNSS fijas del nodo {alert.nodeId} y la bitácora de unidades en camino a
              la Sala de Despacho del 911 Regional.
            </p>
            <div className="p-3 rounded bg-surface-container-low space-y-1 text-[12px]">
              <p className="text-primary font-semibold">Protocolo Automático:</p>
              <p className="text-on-surface-variant font-mono text-[11px]">
                • Envío API REST Webhook cifrado TLS 1.3
              </p>
              <p className="text-on-surface-variant font-mono text-[11px]">
                • Respaldo por ráfaga de datos LoRaWAN Gateway IP
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEscalateModalOpen(false)}
                className="px-4 py-2 rounded bg-surface-container-high text-on-surface text-[12px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  escalateAlertTo911(alert.id);
                  setEscalateModalOpen(false);
                }}
                className="px-4 py-2 rounded bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary/90 flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                Transmitir al 911
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
