import React, { useState } from 'react';
import { ASSET_IMAGES } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';

function formatTimer(totalSeconds: number): string {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export const EmergencyManagementView: React.FC = () => {
  const {
    incident,
    nodes,
    triggerStrobePing,
    transmitVhfPosition,
    addIncidentLogEntry,
    closeIncidentWithPin,
    setSimulationDrillOpen,
  } = useControlCenter();

  const [logInput, setLogInput] = useState('');
  const [selectedStep, setSelectedStep] = useState<3 | 4 | 5>(
    incident.currentStep >= 4 ? (incident.currentStep as 4 | 5) : 3
  );
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [supervisorPin, setSupervisorPin] = useState('');
  const [trailImgErr, setTrailImgErr] = useState(false);
  const [brigadeImgErr, setBrigadeImgErr] = useState(false);

  const originNode =
    nodes.find((n) => n.id === incident.nodeId) || nodes[0];

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logInput.trim()) {
      addIncidentLogEntry('');
      return;
    }
    addIncidentLogEntry(logInput, selectedStep);
    setLogInput('');
  };

  const handleConfirmClose = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = closeIncidentWithPin(supervisorPin);
    if (ok) {
      setCloseModalOpen(false);
      setSupervisorPin('');
    }
  };

  const steps = [
    {
      num: 1,
      title: 'Alerta Recibida',
      time: incident.triggeredAt,
      desc: 'Gateway Central recibió y autenticó trama LoRa SF10 con payload íntegro.',
    },
    {
      num: 2,
      title: 'Alerta Revisada',
      time: '10:36:20 AM',
      desc: 'Op. V. Morales verificó doble click, coordenadas GPS fijas y telemetría de batería.',
    },
    {
      num: 3,
      title: 'Atención Iniciada',
      time: '10:38:05 AM',
      desc: 'Brigada 03 Sector Norte despachada en cuatrimoto todo-terreno con botiquín trauma.',
    },
    {
      num: 4,
      title: 'Emergencia Atendida',
      time: incident.currentStep >= 4 ? '10:49:10 AM' : '--:--:--',
      desc: 'Esperando confirmación de contacto visual y primeros auxilios en terreno.',
    },
    {
      num: 5,
      title: 'Registro Cerrado',
      time: incident.closed ? 'Cerrado' : '--:--:--',
      desc: 'Generación de minuta técnica, archivo satelital y retorno de cuadrilla a base.',
    },
  ];

  return (
    <div className="flex flex-col w-full">
      {/* TOP EMERGENCY STATUS STRIP */}
      <section
        className={`px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 shadow-md ${
          incident.closed
            ? 'bg-tertiary-container text-tertiary-fixed'
            : 'bg-error text-on-error'
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`material-symbols-outlined material-symbols-filled text-2xl ${
              incident.closed ? '' : 'animate-pulse'
            }`}
          >
            {incident.closed ? 'verified_user' : 'warning'}
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold tracking-wider uppercase opacity-90">
              {incident.closed
                ? 'Incidente Archivado y Finalizado'
                : 'Protocolo de Respuesta Inmediata'}
            </span>
            <span className="font-display text-sm sm:text-base uppercase font-bold tracking-tight">
              {incident.closed
                ? 'REGISTRO CERRADO — NODO EN VIGILANCIA NOMINAL'
                : 'EMERGENCIA CRÍTICA - BOTÓN DE PÁNICO ACTIVADO'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full tabular-nums">
            <span className="material-symbols-outlined text-base">timer</span>
            <span className="text-[11px] font-bold uppercase">
              Tiempo Transcurrido:
            </span>
            <span className="text-sm font-bold tracking-wider font-mono">
              {formatTimer(incident.elapsedSeconds)}
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-1.5 text-xs font-semibold opacity-90">
            <span className="material-symbols-outlined text-base">fmd_good</span>
            <span>
              {incident.nodeName} (Nodo {incident.nodeId})
            </span>
          </div>
        </div>
      </section>

      <div className="p-6 flex flex-col gap-6 max-w-[1720px] mx-auto w-full">
        {/* INCIDENT HEADER CARD */}
        <header className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-primary-container text-surface-container-high flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-3xl">
                emergency
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl text-primary tracking-tight font-bold">
                  Gestión de Incidente #{incident.id}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] uppercase font-bold ${
                    incident.closed
                      ? 'bg-tertiary-container text-tertiary-fixed'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  {incident.closed ? 'Cerrado' : incident.priority}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                  {incident.statusLabel}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mt-1">
                Dispositivo de Pánico LoRa{' '}
                <span className="font-semibold text-on-surface">
                  Nodo {incident.nodeId}
                </span>{' '}
                accionado por excursionista en Parque Nacional. Activación doble
                validada vía radioenlace 915 MHz.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {incident.closed ? (
              <button
                type="button"
                onClick={() => setSimulationDrillOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-error text-on-error text-xs font-bold hover:opacity-95 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">
                  assignment_late
                </span>
                <span>Iniciar Nuevo Simulacro</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={triggerStrobePing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base text-secondary">
                    flash_on
                  </span>
                  <span>Pulso Estroboscópico Remoto</span>
                </button>
                <button
                  type="button"
                  onClick={transmitVhfPosition}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    share_location
                  </span>
                  <span>Transmitir Posición a VHF</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* STEPPER / 5-STEP PROTOCOL FLOW */}
        <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-lg">
                schema
              </span>
              <h2 className="font-display text-sm font-bold text-primary uppercase tracking-tight">
                Protocolo Operativo de Atención (5 Fases Clic Seguro)
              </h2>
            </div>
            <span className="text-[11px] font-bold text-on-surface-variant font-mono tabular-nums">
              ESTADO: FASE {incident.currentStep} / 5{' '}
              {incident.closed ? 'COMPLETADO' : 'EN EJECUCIÓN'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {steps.map((step) => {
              const isDone =
                incident.currentStep > step.num ||
                (incident.closed && step.num === 5);
              const isCurrent =
                incident.currentStep === step.num && !incident.closed;
              return (
                <div
                  key={step.num}
                  className={`flex flex-col rounded-xl p-4 relative overflow-hidden ${
                    isCurrent
                      ? 'bg-surface-container-high ring-2 ring-secondary shadow-md'
                      : isDone
                      ? 'bg-surface-container-low'
                      : 'bg-surface-container opacity-75'
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-1.5 ${
                      isDone
                        ? 'bg-tertiary-container'
                        : isCurrent
                        ? 'bg-secondary animate-pulse'
                        : 'bg-outline-variant'
                    }`}
                  />
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-[11px] font-bold ${
                        isCurrent ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      PASO 0{step.num}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-on-tertiary-container font-bold">
                        <span className="material-symbols-outlined material-symbols-filled text-sm">
                          check_circle
                        </span>
                        Completado
                      </span>
                    ) : isCurrent ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping" />
                        En Curso Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant">
                        <span className="material-symbols-outlined text-sm">
                          {step.num === 5 ? 'lock' : 'pending'}
                        </span>
                        Pendiente
                      </span>
                    )}
                  </div>
                  <h3
                    className={`text-sm font-bold ${
                      isCurrent ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <span className="text-xs text-on-surface-variant font-mono mt-0.5 tabular-nums">
                    {step.time}
                  </span>
                  <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2-COLUMN MAIN WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7 Cols) */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* Ficha Diagnóstica */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">
                    contact_emergency
                  </span>
                  <h2 className="font-display text-base font-semibold text-primary">
                    Ficha Diagnóstica del Incidente
                  </h2>
                </div>
                <div className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                  ID ALERTA: {incident.alertCode}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Nodo Emisor
                  </span>
                  <span className="text-base text-primary font-bold mt-0.5">
                    {originNode.id}
                  </span>
                  <span className="text-xs text-secondary">
                    {originNode.firmware}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Naturaleza
                  </span>
                  <span className="text-base text-error font-bold mt-0.5">
                    Pánico / SOS
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Doble pulsación física
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Batería Nodo
                  </span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="material-symbols-outlined text-on-tertiary-container text-base">
                      battery_5_bar
                    </span>
                    <span className="text-base text-primary font-bold">
                      {originNode.batteryPct}%
                    </span>
                  </div>
                  <span className="text-xs text-on-surface-variant">
                    {originNode.voltageV}V · Solar OK
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low flex flex-col">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Sensado Térmico
                  </span>
                  <span className="text-base text-primary font-bold mt-0.5">
                    {originNode.temperatureC} °C
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Humedad: {originNode.humidityPct}%
                  </span>
                </div>
              </div>

              {/* LoRa Route Visualization (3 Saltos) */}
              <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-primary font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-base">
                      route
                    </span>
                    Topología Mesh Recorrida (LoRa 915 MHz)
                  </span>
                  <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                    Latencia de paquete: 480ms · SNR: +6.5 dB
                  </span>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 pt-1">
                  <div className="flex items-center gap-2.5 bg-surface-container-lowest p-3 rounded-lg w-full md:w-auto flex-1 shadow-2xs">
                    <div className="w-8 h-8 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-base">
                        radio_button_checked
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-on-surface truncate">
                        Nodo {originNode.id}
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        Origen (Los Helechos)
                      </span>
                      <span className="text-[11px] text-on-surface-variant font-mono tabular-nums">
                        RSSI: {originNode.rssiDbm} dBm
                      </span>
                    </div>
                  </div>

                  <span className="material-symbols-outlined text-secondary hidden md:block">
                    arrow_forward
                  </span>
                  <span className="material-symbols-outlined text-secondary md:hidden">
                    arrow_downward
                  </span>

                  <div className="flex items-center gap-2.5 bg-surface-container-lowest p-3 rounded-lg w-full md:w-auto flex-1 shadow-2xs">
                    <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-base">
                        cell_tower
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-on-surface truncate">
                        Repetidor CS-005
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        Salto 1 (Cumbre Norte)
                      </span>
                      <span className="text-[11px] text-on-surface-variant font-mono tabular-nums">
                        RSSI: -98 dBm
                      </span>
                    </div>
                  </div>

                  <span className="material-symbols-outlined text-secondary hidden md:block">
                    arrow_forward
                  </span>
                  <span className="material-symbols-outlined text-secondary md:hidden">
                    arrow_downward
                  </span>

                  <div className="flex items-center gap-2.5 bg-surface-container-lowest p-3 rounded-lg w-full md:w-auto flex-1 shadow-2xs">
                    <div className="w-8 h-8 rounded-full bg-tertiary-container text-tertiary-fixed flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-base">
                        hub
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-on-surface truncate">
                        Gateway Central
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        Consola de Control
                      </span>
                      <span className="text-[11px] text-on-tertiary-container font-mono font-bold">
                        2 saltos directos
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Geographic Position & Access Route */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">
                    map
                  </span>
                  <h2 className="font-display text-base font-semibold text-primary">
                    Localización y Ruta de Acceso Táctico
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-surface-container text-primary font-mono text-[11px] font-bold tabular-nums">
                  GPS: {incident.coordinates}
                </span>
              </div>

              <div className="relative w-full h-72 rounded-xl overflow-hidden shadow-sm bg-primary-container">
                {!trailImgErr && (
                  <img
                    src={ASSET_IMAGES.trailSatelliteMap}
                    alt="Vista satelital Sendero Los Helechos Parque Nacional"
                    referrerPolicy="no-referrer"
                    onError={() => setTrailImgErr(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />

                <div className="absolute top-4 left-4 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-md flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-error animate-ping" />
                  <span className="text-xs text-primary font-bold">
                    Punto Cero: {incident.nodeName}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest/95 backdrop-blur-md p-3.5 rounded-xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-secondary-container text-on-secondary-container shrink-0">
                      <span className="material-symbols-outlined text-xl">
                        two_wheeler
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-primary font-bold">
                        Ruta Recomendada de Penetración
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Acceso por camino forestal B hacia sendero norte.
                        Desnivel +140m.
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col md:text-right shrink-0 tabular-nums">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                      Tiempo Estimado de Arribo
                    </span>
                    <span className="text-sm text-secondary font-bold font-mono">
                      {incident.etaMinutes} min (10:50 AM)
                    </span>
                  </div>
                </div>
              </div>

              {/* Brigada Asignada */}
              <div className="p-4 rounded-xl bg-surface-container-low flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {!brigadeImgErr ? (
                    <img
                      src={ASSET_IMAGES.rangerBrigade}
                      alt="Brigada de Rescate Guardaparques"
                      referrerPolicy="no-referrer"
                      onError={() => setBrigadeImgErr(true)}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-sm"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl">
                        groups
                      </span>
                    </div>
                  )}
                  <div className="flex flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-primary">
                        {incident.brigadeName}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
                        En Desplazamiento
                      </span>
                    </div>
                    <span className="text-xs text-on-surface font-medium mt-0.5">
                      Rescatistas: {incident.brigadeMembers}
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      Móvil: {incident.brigadeVehicle}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-1">
                  <span className="px-2.5 py-1 rounded bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">mic</span>
                    Radio VHF: {incident.brigadeChannel}
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Último contacto radial: {incident.lastRadioContact}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: BITÁCORA Y FORMULARIO (5 Cols) */}
          <section className="lg:col-span-5 flex flex-col gap-6">
            {/* Bitácora Cronológica */}
            <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">
                    history_toggle_off
                  </span>
                  <h2 className="font-display text-base font-semibold text-primary">
                    Bitácora Cronológica de Acciones
                  </h2>
                </div>
                <span className="text-[11px] font-bold text-on-surface-variant tabular-nums">
                  {incident.actionLogs.length} registros
                </span>
              </div>

              <div className="relative flex flex-col gap-4 pl-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high max-h-80 overflow-y-auto custom-scrollbar pr-1">
                {incident.actionLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="relative flex flex-col gap-0.5 pl-2"
                  >
                    {entry.isUrgent ? (
                      <>
                        <div className="absolute -left-[17px] top-1 w-3 h-3 rounded-full bg-error animate-ping" />
                        <div className="absolute -left-[17px] top-1 w-3 h-3 rounded-full bg-error" />
                      </>
                    ) : (
                      <div className="absolute -left-[17px] top-1 w-3 h-3 rounded-full bg-secondary" />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono font-bold tabular-nums ${
                          entry.isUrgent ? 'text-error' : 'text-secondary'
                        }`}
                      >
                        {entry.time}
                      </span>
                      <span className="text-[11px] text-on-surface-variant font-medium">
                        {entry.author}
                      </span>
                    </div>
                    <p
                      className={`text-sm text-on-surface ${
                        entry.isUrgent ? 'font-medium' : ''
                      }`}
                    >
                      {entry.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Formulario de Operador */}
            <form
              onSubmit={handleSubmitEntry}
              className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-4"
            >
              <div className="flex items-center gap-2 pb-1">
                <span className="material-symbols-outlined text-secondary text-lg">
                  edit_note
                </span>
                <h2 className="font-display text-base font-semibold text-primary">
                  Registrar Nueva Acción / Observación
                </h2>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                  Plantillas Rápidas:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLogInput(
                        'Contacto radial establecido con usuario en sitio; consciente pero desorientado.'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    + Contacto establecido
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLogInput(
                        'Asistencia médica requerida: probable esguince o traumatismo menor.'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    + Asistencia médica req.
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLogInput(
                        'Falsa alarma descartada: usuario ratifica emergencia por extravío en sendero.'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    + Falsa alarma descartada
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="log-input"
                  className="text-xs font-semibold text-on-surface"
                >
                  Detalle de la novedad u orden emitida:
                </label>
                <textarea
                  id="log-input"
                  rows={4}
                  value={logInput}
                  onChange={(e) => setLogInput(e.target.value)}
                  placeholder="Escriba los detalles observados por radio, condición del terreno o instrucciones..."
                  className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-secondary text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="status-selector"
                  className="text-xs font-semibold text-on-surface"
                >
                  Actualizar fase del protocolo:
                </label>
                <select
                  id="status-selector"
                  value={selectedStep}
                  onChange={(e) =>
                    setSelectedStep(Number(e.target.value) as 3 | 4 | 5)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-semibold focus:outline-2 focus:outline-secondary cursor-pointer"
                >
                  <option value={3}>
                    Mantener en: Paso 3 - Atención Iniciada (En camino)
                  </option>
                  <option value={4}>
                    Avanzar a: Paso 4 - Emergencia Atendida (Contacto en sitio)
                  </option>
                  <option value={5}>
                    Avanzar a: Paso 5 - Registro Cerrado (Concluido)
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold transition-colors shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    add_task
                  </span>
                  <span>Registrar Entrada en Bitácora</span>
                </button>

                {!incident.closed && (
                  <button
                    type="button"
                    onClick={() => setCloseModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-error-container text-error hover:text-on-error-container text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">
                      verified_user
                    </span>
                    <span>Finalizar y Cerrar Incidente (Requiere Clave)</span>
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Modal Confirmación Cierre con Clave de Supervisor */}
      {closeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Autorización de Cierre de Incidente"
          className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCloseModalOpen(false);
          }}
        >
          <form
            onSubmit={handleConfirmClose}
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-error text-on-error px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">verified_user</span>
                <h2 className="font-display text-base font-bold">
                  Cierre Definitivo #{incident.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCloseModalOpen(false)}
                className="p-1 rounded hover:bg-white/20 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <p className="text-sm text-on-surface-variant">
                Esta acción avanzará el protocolo a{' '}
                <strong>Paso 5 (Registro Cerrado)</strong>, desactivará la
                sirena en consola y archivará la minuta oficial del nodo{' '}
                <strong>{incident.nodeId}</strong>.
              </p>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="supervisor-pin"
                  className="text-xs font-bold text-on-surface"
                >
                  Clave de Supervisor (use <code className="font-mono">1234</code>):
                </label>
                <input
                  id="supervisor-pin"
                  type="password"
                  value={supervisorPin}
                  onChange={(e) => setSupervisorPin(e.target.value)}
                  placeholder="Ingrese PIN de autorización..."
                  required
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low font-mono text-sm text-on-surface focus:outline-2 focus:outline-error"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCloseModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-error text-on-error text-xs font-bold shadow-sm cursor-pointer"
                >
                  Confirmar Cierre Oficial
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
