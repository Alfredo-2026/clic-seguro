import { useState } from 'react';

const NODE_DETAILS: Record<string, { label: string; status: string }> = {
  sos: { label: 'BOTÓN SOS · Activación física + LED/LCD', status: 'SEÑAL EMITIDA' },
  lora: { label: 'NODO LoRa · ESP32 Largo Alcance', status: 'RETRANSMITIENDO' },
  repeater: { label: 'REPETIDOR · Malla Autónoma', status: 'SALTO ACTIVO' },
  control: { label: 'CENTRO DE CONTROL · Web / CRM / ERP', status: 'ENLACE ACTIVO' },
};

export function Slide1Cover() {
  const [selectedNode, setSelectedNode] = useState<string>('control');
  const currentInfo = NODE_DETAILS[selectedNode] ?? NODE_DETAILS.control;

  return (
    <section
      aria-label="Portada"
      className="slide-enter w-full h-full flex flex-col justify-between bg-navy bg-tech-grid text-surface p-6 sm:p-8 lg:p-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-navy-soft border border-cyan/30">
          <span className="w-2 h-2 rounded-full bg-cyan" />
          <span className="font-mono text-xs tracking-wider text-cyan uppercase">
            Proyecto Tecnológico · Red LoRa
          </span>
        </div>
        <span className="font-mono text-xs text-surface/65">
          IHC · UNIDAD 5 · PRESENTACIÓN ACADÉMICA
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-4 lg:py-0">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-sm uppercase tracking-widest text-cyan font-semibold">
              Sistema Tecnológico Clic Seguro
            </p>
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl leading-tight text-surface text-balance">
              PLAN DE EVALUACIÓN DE 7 PASOS
            </h1>
          </div>
          <p className="text-base lg:text-lg text-surface/85 leading-relaxed max-w-xl text-pretty">
            Evaluación del desempeño, usabilidad, aceptación y seguridad desde la Interacción Humano-Computadora.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-soft border border-line/15">
              <span className="material-symbols-outlined text-cyan text-[18px]">sensors</span>
              <span className="text-xs font-medium text-surface/90">Nodos Autónomos LoRa</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-soft border border-line/15">
              <span className="material-symbols-outlined text-success text-[18px]">fact_check</span>
              <span className="text-xs font-medium text-surface/90">Web · CRM · ERP</span>
            </div>
          </div>
        </div>

        {/* Cover Visual: Emergency Device + LoRa Mesh + Control Center */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-full bg-navy-deep/80 rounded-2xl border border-tech/40 p-5 shadow-xl">
            <svg
              viewBox="0 0 380 260"
              className="w-full h-auto"
              role="img"
              aria-label="Diagrama interactivo de red LoRa Clic Seguro"
            >
              {/* Connection lines */}
              <path
                d="M72 185 Q130 130 190 135"
                fill="none"
                stroke="#22B8CF"
                strokeWidth={selectedNode === 'sos' || selectedNode === 'lora' ? '2.8' : '2'}
                strokeDasharray="5 4"
              />
              <path
                d="M190 135 Q245 85 305 82"
                fill="none"
                stroke="#1769AA"
                strokeWidth={selectedNode === 'lora' || selectedNode === 'control' ? '3' : '2.5'}
              />
              <path
                d="M72 185 Q180 215 245 180"
                fill="none"
                stroke="#1769AA"
                strokeWidth={selectedNode === 'sos' || selectedNode === 'repeater' ? '2.4' : '1.8'}
                strokeDasharray="4 4"
              />
              <path
                d="M245 180 Q285 135 305 82"
                fill="none"
                stroke="#22B8CF"
                strokeWidth={selectedNode === 'repeater' || selectedNode === 'control' ? '2.8' : '2'}
              />
              {/* LoRa signal arcs */}
              <path
                d="M92 162 A24 24 0 0 1 112 182"
                fill="none"
                stroke="#22B8CF"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M98 152 A36 36 0 0 1 126 180"
                fill="none"
                stroke="#22B8CF"
                strokeWidth="1.5"
                strokeOpacity="0.6"
                strokeLinecap="round"
              />

              {/* Node 1: Emergency Button Device */}
              <g
                onClick={() => setSelectedNode('sos')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Seleccionar Botón SOS"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode('sos');
                  }
                }}
              >
                <rect
                  x="24"
                  y="150"
                  width="76"
                  height="82"
                  rx="12"
                  fill="#10243A"
                  stroke={selectedNode === 'sos' ? '#F2A541' : '#22B8CF'}
                  strokeWidth={selectedNode === 'sos' ? '2.8' : '2'}
                />
                <circle cx="62" cy="184" r="18" fill="#F2A541" />
                <circle cx="62" cy="184" r="11" fill="#FFFFFF" fillOpacity="0.25" />
                <text
                  x="62"
                  y="220"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9"
                  fontFamily="Source Code Pro"
                >
                  BOTÓN SOS
                </text>
              </g>

              {/* Node 2: Repeater Node */}
              <g
                onClick={() => setSelectedNode('lora')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Seleccionar Nodo LoRa"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode('lora');
                  }
                }}
              >
                <circle
                  cx="190"
                  cy="135"
                  r="24"
                  fill="#1769AA"
                  stroke={selectedNode === 'lora' ? '#FFFFFF' : '#22B8CF'}
                  strokeWidth={selectedNode === 'lora' ? '2.8' : '2'}
                />
                <circle cx="190" cy="135" r="8" fill="#FFFFFF" />
                <text
                  x="190"
                  y="174"
                  textAnchor="middle"
                  fill="#22B8CF"
                  fontSize="9"
                  fontFamily="Source Code Pro"
                >
                  NODO LoRa
                </text>
              </g>

              {/* Node 3: Secondary Node */}
              <g
                onClick={() => setSelectedNode('repeater')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Seleccionar Repetidor"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode('repeater');
                  }
                }}
              >
                <circle
                  cx="245"
                  cy="180"
                  r="18"
                  fill="#10243A"
                  stroke={selectedNode === 'repeater' ? '#22B8CF' : '#1769AA'}
                  strokeWidth={selectedNode === 'repeater' ? '2.8' : '2'}
                />
                <circle cx="245" cy="180" r="6" fill="#22B8CF" />
                <text
                  x="245"
                  y="210"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fillOpacity="0.8"
                  fontSize="8.5"
                  fontFamily="Source Code Pro"
                >
                  REPETIDOR
                </text>
              </g>

              {/* Control Center */}
              <g
                onClick={() => setSelectedNode('control')}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Seleccionar Centro de Control"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNode('control');
                  }
                }}
              >
                <rect
                  x="255"
                  y="24"
                  width="106"
                  height="76"
                  rx="10"
                  fill="#10243A"
                  stroke={selectedNode === 'control' ? '#22B8CF' : '#20A477'}
                  strokeWidth={selectedNode === 'control' ? '2.6' : '2'}
                />
                <rect x="265" y="34" width="86" height="42" rx="4" fill="#0B1A2B" />
                <rect x="271" y="40" width="32" height="14" rx="2" fill="#20A477" fillOpacity="0.35" />
                <rect x="308" y="40" width="36" height="14" rx="2" fill="#1769AA" fillOpacity="0.5" />
                <rect x="271" y="59" width="73" height="10" rx="2" fill="#22B8CF" fillOpacity="0.25" />
                <text
                  x="308"
                  y="91"
                  textAnchor="middle"
                  fill="#20A477"
                  fontSize="8.5"
                  fontFamily="Source Code Pro"
                >
                  CENTRO DE CONTROL
                </text>
              </g>
            </svg>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-navy-soft text-[11px] font-mono text-surface/75">
              <span className="truncate">{currentInfo.label}</span>
              <span className="text-success shrink-0">{currentInfo.status}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-navy-soft text-xs text-surface/65 font-mono">
        <span>CLIC SEGURO · DOCUMENTO DE EVALUACIÓN</span>
        <span className="tabular-nums">DIAPOSITIVA 01 / 13</span>
      </div>
    </section>
  );
}

const FLOW_STEPS = [
  {
    id: 0,
    icon: 'emergency',
    iconBg: 'bg-warning-light text-warning',
    border: 'border-tech/40',
    title: '1. Activación',
    subtitle: 'Botón + ESP32 LoRa',
    matchedComponents: [0, 1, 2, 3, 4],
  },
  {
    id: 1,
    icon: 'cell_tower',
    iconBg: 'bg-cyan-light text-tech',
    border: 'border-cyan/40',
    title: '2. Retransmisión',
    subtitle: 'Red de nodos repetidores',
    matchedComponents: [4, 5],
  },
  {
    id: 2,
    icon: 'router',
    iconBg: 'bg-tech-light text-tech',
    border: 'border-tech/40',
    title: '3. Recepción',
    subtitle: 'Gateway principal',
    matchedComponents: [6],
  },
  {
    id: 3,
    icon: 'monitoring',
    iconBg: 'bg-success text-surface',
    border: 'border-navy',
    title: '4. Monitoreo',
    subtitle: 'Centro de control',
    matchedComponents: [6],
    dark: true,
  },
];

const ECOSYSTEM_COMPONENTS = [
  {
    icon: 'radio_button_checked',
    iconColor: 'text-warning',
    label: 'Botón físico de emergencia',
    span2: false,
  },
  {
    icon: 'memory',
    iconColor: 'text-tech',
    label: 'Microcontrolador ESP32 LoRa',
    span2: false,
  },
  {
    icon: 'tv',
    iconColor: 'text-cyan',
    label: 'Pantalla LCD informativa',
    span2: false,
  },
  {
    icon: 'notifications_active',
    iconColor: 'text-warning',
    label: 'Indicadores LED y señales sonoras',
    span2: false,
  },
  {
    icon: 'solar_power',
    iconColor: 'text-success',
    label: 'Batería recargable y panel solar',
    span2: false,
  },
  {
    icon: 'hub',
    iconColor: 'text-tech',
    label: 'Red de nodos repetidores',
    span2: false,
  },
  {
    icon: 'settings_input_antenna',
    iconColor: 'text-cyan',
    label: 'Gateway o receptor principal conectado al sistema central',
    span2: true,
  },
];

export function Slide2Context() {
  const [activeFlow, setActiveFlow] = useState<number | null>(null);
  const highlightedSet =
    activeFlow !== null ? new Set(FLOW_STEPS[activeFlow]?.matchedComponents ?? []) : null;

  return (
    <section
      aria-label="¿Qué es Clic Seguro?"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            01 · Contexto del Proyecto
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            ¿Qué es Clic Seguro?
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-tech-light text-tech text-xs font-medium whitespace-nowrap">
          Arquitectura Hardware + Red
        </span>
      </div>

      <div className="flex flex-col gap-5 my-auto py-3 lg:py-0">
        <p className="text-sm lg:text-base text-ink-muted max-w-4xl">
          Clic Seguro es un sistema de{' '}
          <strong className="text-navy">botones de emergencia autónomos</strong> que utiliza
          comunicación <strong className="text-tech">LoRa</strong> de largo alcance y bajo consumo
          para transmitir alertas entre nodos hasta alcanzar un punto de control digital.
        </p>

        {/* Transmission Diagram */}
        <div className="bg-surface-alt rounded-xl border border-line p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Flujo de transmisión de alerta
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {FLOW_STEPS.map((step) => {
              const isSelected = activeFlow === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveFlow(isSelected ? null : step.id)}
                  className={`text-left rounded-lg p-3 border flex items-center gap-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-tech ${
                    step.dark
                      ? 'bg-navy text-surface border-navy'
                      : 'bg-surface text-navy'
                  } ${
                    isSelected
                      ? 'ring-2 ring-cyan border-cyan shadow-sm'
                      : step.border
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${step.iconBg}`}
                  >
                    <span className="material-symbols-outlined">{step.icon}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{step.title}</p>
                    <p
                      className={`text-[11px] ${
                        step.dark ? 'text-cyan' : 'text-ink-muted'
                      }`}
                    >
                      {step.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7 Hardware/System Components */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2.5">
            Componentes del ecosistema físico
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ECOSYSTEM_COMPONENTS.map((comp, idx) => {
              const isHighlighted = highlightedSet ? highlightedSet.has(idx) : false;
              const isDimmed = highlightedSet !== null && !isHighlighted;
              return (
                <div
                  key={comp.label}
                  className={`${
                    comp.span2
                      ? 'sm:col-span-2 bg-navy text-surface'
                      : 'bg-surface-alt border border-line text-navy'
                  } flex items-center gap-2.5 p-2.5 rounded-lg transition-opacity ${
                    isHighlighted ? 'ring-2 ring-cyan' : ''
                  } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                >
                  <span className={`material-symbols-outlined ${comp.iconColor} text-[20px]`}>
                    {comp.icon}
                  </span>
                  <span className="text-xs font-medium">{comp.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">CONTEXTO · 02 / 13</span>
      </div>
    </section>
  );
}

export function Slide3WhyEvaluate() {
  const pillars = [
    {
      icon: 'touch_app',
      iconClass: 'bg-tech-light text-tech',
      title: 'Usabilidad',
      desc: 'Facilidad para comprender y utilizar las interfaces sin confusión.',
    },
    {
      icon: 'speed',
      iconClass: 'bg-cyan-light text-tech',
      title: 'Desempeño',
      desc: 'Rapidez y eficacia al realizar tareas críticas de monitoreo.',
    },
    {
      icon: 'lock',
      iconClass: 'bg-warning-light text-warning',
      title: 'Seguridad',
      desc: 'Protección de información, trazabilidad y control de accesos.',
    },
    {
      icon: 'sentiment_satisfied',
      iconClass: 'bg-success-light text-success',
      title: 'Satisfacción',
      desc: 'Percepción, comodidad y confianza de los usuarios al operar.',
    },
  ];

  return (
    <section
      aria-label="Más allá del funcionamiento técnico"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            02 · Fundamento en IHC
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Más allá del funcionamiento técnico
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-surface-alt border border-line text-navy text-xs font-medium whitespace-nowrap">
          Unidad 5 · Interacción Humano-Computadora
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto py-3 lg:py-0">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="text-sm lg:text-base text-ink-muted leading-relaxed">
            De acuerdo con la{' '}
            <strong className="text-navy">Unidad 5 de Interacción Humano-Computadora</strong>,
            evaluar un sistema implica comprobar que las personas pueden utilizarlo correctamente y
            que satisface sus necesidades reales de operación.
          </p>

          <blockquote className="bg-navy text-surface rounded-xl p-5 border-l-4 border-cyan shadow-md">
            <span className="material-symbols-outlined text-cyan text-[24px] mb-1">
              format_quote
            </span>
            <p className="font-headline text-base lg:text-lg leading-snug text-balance">
              &quot;No basta con comprobar que el sistema funciona técnicamente; también debe
              funcionar para las personas&quot;.
            </p>
          </blockquote>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="bg-surface-alt rounded-xl p-4 border border-line flex flex-col gap-2"
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${pillar.iconClass}`}
              >
                <span className="material-symbols-outlined">{pillar.icon}</span>
              </div>
              <h3 className="font-headline text-lg text-navy">{pillar.title}</h3>
              <p className="text-xs lg:text-sm text-ink-muted">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">FUNDAMENTO · 03 / 13</span>
      </div>
    </section>
  );
}

export function Slide4ThreeSystems() {
  return (
    <section
      aria-label="Alcance de la evaluación"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            03 · Ecosistema de Software
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Alcance de la evaluación
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-tech-light text-tech text-xs font-medium whitespace-nowrap">
          3 Plataformas Integradas
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 my-auto items-stretch py-3 lg:py-0">
        {/* WEB */}
        <div className="bg-surface-alt rounded-xl border border-line p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-navy text-cyan flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">dashboard</span>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-tech font-semibold">
                  Módulo 01
                </p>
                <h3 className="font-headline text-base text-navy">WEB – Centro de control</h3>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tech shrink-0" />
                Dashboard en tiempo real
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tech shrink-0" />
                Monitoreo de nodos LoRa
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tech shrink-0" />
                Mapa de cobertura
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tech shrink-0" />
                Alertas y emergencias
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tech shrink-0" />
                Historial y reportes
              </li>
            </ul>
          </div>
          {/* Mini UI Illustration: Web Dashboard */}
          <div className="bg-navy rounded-lg p-2.5 border border-navy-soft">
            <div className="flex items-center justify-between mb-2">
              <span className="w-12 h-1.5 rounded bg-cyan/60" />
              <span className="w-3 h-3 rounded-full bg-success" />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="col-span-2 h-12 rounded bg-navy-soft border border-tech/40 flex items-center justify-center">
                <span className="material-symbols-outlined text-cyan text-[18px]">map</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="h-5 rounded bg-warning/25 border border-warning/60" />
                <div className="h-6 rounded bg-tech/30" />
              </div>
            </div>
          </div>
        </div>

        {/* CRM */}
        <div className="bg-surface-alt rounded-xl border border-line p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-tech text-surface flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">support_agent</span>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-tech font-semibold">
                  Módulo 02
                </p>
                <h3 className="font-headline text-base text-navy">CRM – Relaciones y atención</h3>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Organizaciones y clientes
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Gestión de contactos
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Seguimiento de incidencias
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Solicitudes de soporte
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Satisfacción y retroalimentación
              </li>
            </ul>
          </div>
          {/* Mini UI Illustration: CRM */}
          <div className="bg-surface rounded-lg p-2.5 border border-line">
            <div className="flex items-center justify-between mb-2">
              <span className="w-16 h-1.5 rounded bg-navy/30" />
              <span className="px-1.5 py-0.5 rounded bg-success-light text-success text-[9px] font-mono">
                TICKET #42
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-4 rounded bg-surface-alt border border-line flex items-center px-1.5 gap-1">
                <span className="w-2 h-2 rounded-full bg-warning" />
                <span className="w-20 h-1.5 rounded bg-ink-muted/30" />
              </div>
              <div className="h-4 rounded bg-surface-alt border border-line flex items-center px-1.5 gap-1">
                <span className="w-2 h-2 rounded-full bg-success" />
                <span className="w-24 h-1.5 rounded bg-ink-muted/30" />
              </div>
            </div>
          </div>
        </div>

        {/* ERP */}
        <div className="bg-surface-alt rounded-xl border border-line p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-success text-surface flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">inventory_2</span>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-success font-semibold">
                  Módulo 03
                </p>
                <h3 className="font-headline text-base text-navy">
                  ERP – Administración operativa
                </h3>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Ventas y servicios
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Compras y adquisiciones
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Inventario y almacenes
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Proyectos de campo
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Mantenimiento preventivo
              </li>
            </ul>
          </div>
          {/* Mini UI Illustration: ERP */}
          <div className="bg-surface rounded-lg p-2.5 border border-line">
            <div className="grid grid-cols-3 gap-1 mb-1.5">
              <div className="h-3 rounded bg-tech-light" />
              <div className="h-3 rounded bg-tech-light" />
              <div className="h-3 rounded bg-tech-light" />
            </div>
            <div className="space-y-1">
              <div className="h-3 rounded bg-surface-alt" />
              <div className="h-3 rounded bg-surface-alt" />
              <div className="h-3 rounded bg-surface-alt" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">ALCANCE · 04 / 13</span>
      </div>
    </section>
  );
}
