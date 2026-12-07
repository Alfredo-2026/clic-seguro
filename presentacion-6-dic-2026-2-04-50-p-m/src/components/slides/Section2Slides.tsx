import { useState } from 'react';

interface Slide5Props {
  onNavigateSlide: (index: number) => void;
}

export function Slide5Overview({ onNavigateSlide }: Slide5Props) {
  const row1 = [
    {
      num: '01',
      badgeClass: 'bg-navy text-surface',
      icon: 'target',
      iconClass: 'text-tech',
      title: 'Definir el alcance',
      desc: 'Delimitar módulos, usuarios, tareas críticas y contexto de uso.',
      targetIndex: 5,
    },
    {
      num: '02',
      badgeClass: 'bg-navy text-surface',
      icon: 'rule',
      iconClass: 'text-tech',
      title: 'Establecer criterios',
      desc: 'Fijar indicadores medibles de eficacia, eficiencia y seguridad.',
      targetIndex: 5,
    },
    {
      num: '03',
      badgeClass: 'bg-tech text-surface',
      icon: 'assignment',
      iconClass: 'text-cyan',
      title: 'Seleccionar métodos',
      desc: 'Elegir técnicas de evaluación e instrumentos de registro.',
      targetIndex: 6,
    },
    {
      num: '04',
      badgeClass: 'bg-tech text-surface',
      icon: 'science',
      iconClass: 'text-cyan',
      title: 'Preparar el ambiente',
      desc: 'Acondicionar laboratorio, cuentas demo, nodos y voluntarios.',
      targetIndex: 7,
    },
  ];

  const row2 = [
    {
      num: '05',
      cardClass: 'bg-surface border-tech/40 text-navy',
      badgeClass: 'bg-cyan text-navy',
      icon: 'play_circle',
      iconClass: 'text-tech',
      title: 'Ejecutar las pruebas',
      desc: 'Realizar simulacros de software y hardware recopilando evidencia.',
      descClass: 'text-ink-muted',
      targetIndex: 8,
    },
    {
      num: '06',
      cardClass: 'bg-surface border-warning/50 text-navy',
      badgeClass: 'bg-warning text-navy',
      icon: 'analytics',
      iconClass: 'text-warning',
      title: 'Analizar resultados',
      desc: 'Calcular métricas de uso y priorizar hallazgos por severidad.',
      descClass: 'text-ink-muted',
      targetIndex: 9,
    },
    {
      num: '07',
      cardClass: 'bg-navy border-navy text-surface shadow-md',
      badgeClass: 'bg-success text-surface',
      icon: 'verified',
      iconClass: 'text-success',
      title: 'Validar aceptación',
      desc: 'Aplicar mejoras, repetir pruebas y confirmar criterios de calidad.',
      descClass: 'text-surface/80',
      targetIndex: 10,
    },
  ];

  return (
    <section
      aria-label="Metodología de evaluación"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface bg-light-grid p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            04 · Visión General
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Metodología de evaluación
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-navy text-cyan text-xs font-mono whitespace-nowrap">
          7 PASOS SECUENCIALES
        </span>
      </div>

      <div className="flex flex-col gap-5 my-auto py-3 lg:py-0">
        {/* Row 1: Steps 1 to 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {row1.map((step) => (
            <button
              key={step.num}
              type="button"
              onClick={() => onNavigateSlide(step.targetIndex)}
              title={`Ir al detalle del Paso ${step.num}`}
              className="text-left bg-surface rounded-xl border border-line p-4 shadow-sm flex flex-col gap-2 hover:border-tech hover:shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-tech"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center tabular-nums ${step.badgeClass}`}
                >
                  {step.num}
                </span>
                <span className={`material-symbols-outlined ${step.iconClass}`}>{step.icon}</span>
              </div>
              <h3 className="font-headline text-sm text-navy">{step.title}</h3>
              <p className="text-xs text-ink-muted">{step.desc}</p>
            </button>
          ))}
        </div>

        {/* Row 2: Steps 5 to 7 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto w-full">
          {row2.map((step) => (
            <button
              key={step.num}
              type="button"
              onClick={() => onNavigateSlide(step.targetIndex)}
              title={`Ir al detalle del Paso ${step.num}`}
              className={`text-left rounded-xl border p-4 shadow-sm flex flex-col gap-2 hover:ring-2 hover:ring-cyan transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-tech ${step.cardClass}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center tabular-nums ${step.badgeClass}`}
                >
                  {step.num}
                </span>
                <span className={`material-symbols-outlined ${step.iconClass}`}>{step.icon}</span>
              </div>
              <h3 className="font-headline text-sm">{step.title}</h3>
              <p className={`text-xs ${step.descClass}`}>{step.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">METODOLOGÍA · 05 / 13</span>
      </div>
    </section>
  );
}

const MATRIX_ROWS = [
  {
    modulo: 'WEB',
    perfil: 'Operador',
    tarea: 'Localizar alerta y nodo',
    ejemplo:
      'Un operador debe localizar una alerta activa, identificar el nodo LoRa que la originó y consultar su estado actual.',
  },
  {
    modulo: 'CRM',
    perfil: 'Soporte',
    tarea: 'Registrar incidencia',
    ejemplo:
      'Un agente de soporte debe registrar una incidencia reportada por un cliente, asociar el dispositivo y dar seguimiento al ticket.',
  },
  {
    modulo: 'ERP',
    perfil: 'Técnico',
    tarea: 'Asignar mantenimiento',
    ejemplo:
      'Un técnico debe consultar el inventario de nodos de campo, programar mantenimiento preventivo y asignar materiales.',
  },
];

export function Slide6Steps1And2() {
  const [selectedMatrixIdx, setSelectedMatrixIdx] = useState(0);
  const activeExample = MATRIX_ROWS[selectedMatrixIdx] ?? MATRIX_ROWS[0];

  const criteria = [
    { label: 'Eficacia', dot: 'bg-success' },
    { label: 'Eficiencia', dot: 'bg-tech' },
    { label: 'Satisfacción', dot: 'bg-cyan' },
    { label: 'Facilidad de aprendizaje', dot: 'bg-tech' },
    { label: 'Seguridad', dot: 'bg-warning' },
  ];

  return (
    <section
      aria-label="Pasos 1 y 2: Planificación e Indicadores"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex items-start justify-between border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            05 · Pasos 1 y 2
          </span>
          <h2 className="font-headline text-xl sm:text-2xl lg:text-3xl text-navy mt-0.5 text-balance">
            Primera fase – Definir qué se evaluará y cómo se medirá
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto py-3 lg:py-0">
        {/* Paso 1 */}
        <div className="lg:col-span-4 bg-surface-alt rounded-xl border border-line p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-navy text-surface font-mono text-xs font-bold">
              PASO 1
            </span>
            <h3 className="font-headline text-base text-navy">Definir el alcance</h3>
          </div>
          <ul className="space-y-2 text-xs text-ink-muted">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tech text-[16px]">check_circle</span>
              <span>Identificar módulos Web, CRM y ERP.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tech text-[16px]">check_circle</span>
              <span>Reconocer los perfiles de usuario.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tech text-[16px]">check_circle</span>
              <span>Establecer las tareas críticas.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tech text-[16px]">check_circle</span>
              <span>Definir las condiciones de uso.</span>
            </li>
          </ul>
        </div>

        {/* Paso 2 */}
        <div className="lg:col-span-3 bg-surface-alt rounded-xl border border-line p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-tech text-surface font-mono text-xs font-bold">
              PASO 2
            </span>
            <h3 className="font-headline text-base text-navy">Criterios</h3>
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-medium text-navy">
            {criteria.map((c) => (
              <div
                key={c.label}
                className="px-2.5 py-1.5 rounded bg-surface border border-line flex items-center gap-2"
              >
                <span className={`w-2 h-2 rounded-full ${c.dot} shrink-0`} />
                <span>{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Evaluation Matrix + Example */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-surface rounded-xl border border-line p-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-tech font-semibold mb-2">
              Matriz de evaluación
            </p>
            <table className="w-full text-[11px] text-left">
              <thead>
                <tr className="border-b border-line text-ink-muted font-mono">
                  <th className="py-1">Módulo</th>
                  <th className="py-1">Perfil</th>
                  <th className="py-1">Tarea crítica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-navy">
                {MATRIX_ROWS.map((row, idx) => {
                  const isActive = idx === selectedMatrixIdx;
                  return (
                    <tr
                      key={row.modulo}
                      onClick={() => setSelectedMatrixIdx(idx)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-tech-light/70' : 'hover:bg-surface-alt'
                      }`}
                    >
                      <td className="py-1.5 pl-1 font-semibold">{row.modulo}</td>
                      <td className="py-1.5">{row.perfil}</td>
                      <td className="py-1.5 pr-1">{row.tarea}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-navy text-surface rounded-xl p-3.5 flex items-start gap-3">
            <span className="material-symbols-outlined text-cyan text-[22px] shrink-0">
              visibility
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-cyan">
                Ejemplo de tarea crítica · {activeExample.modulo}
              </p>
              <p className="text-xs text-surface/90 mt-0.5">{activeExample.ejemplo}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASOS 1 Y 2 · 06 / 13</span>
      </div>
    </section>
  );
}
