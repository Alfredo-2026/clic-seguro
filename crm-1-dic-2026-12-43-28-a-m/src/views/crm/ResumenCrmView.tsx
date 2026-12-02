import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

type PeriodKey = '30' | '90' | '365';

const PERIOD_STATS: Record<
  PeriodKey,
  {
    orgsDelta: string;
    activeMesh: string;
    requests: number;
    requestsNote: string;
    resolved: number;
    resolvedRate: string;
    csat: string;
    csatReviews: string;
    firstResponse: string;
    firstResponsePct: number;
    resolutionTime: string;
    resolutionPct: number;
    slaConformity: string;
    quarterlyRatio: string;
    bars: { month: string; inPct: number; outPct: number; inVal: number; outVal: number; active?: boolean }[];
  }
> = {
  '30': {
    orgsDelta: '+4 mes',
    activeMesh: '32 Activas en malla',
    requests: 7,
    requestsNote: '3 revisión · 4 asignadas',
    resolved: 42,
    resolvedRate: '95.4%',
    csat: '4.8',
    csatReviews: '64 valoraciones',
    firstResponse: '18 min',
    firstResponsePct: 60,
    resolutionTime: '4.2 hrs',
    resolutionPct: 70,
    slaConformity: '98.2%',
    quarterlyRatio: '96.1%',
    bars: [
      { month: 'OCT', inPct: 60, outPct: 55, inVal: 28, outVal: 26 },
      { month: 'NOV', inPct: 72, outPct: 68, inVal: 34, outVal: 32 },
      { month: 'DIC', inPct: 85, outPct: 82, inVal: 40, outVal: 39 },
      { month: 'ENE', inPct: 65, outPct: 63, inVal: 31, outVal: 30 },
      { month: 'FEB', inPct: 78, outPct: 76, inVal: 37, outVal: 36 },
      { month: 'MAR', inPct: 94, outPct: 90, inVal: 44, outVal: 42, active: true },
    ],
  },
  '90': {
    orgsDelta: '+9 trim',
    activeMesh: '34 Activas en malla',
    requests: 19,
    requestsNote: '6 revisión · 13 asignadas',
    resolved: 118,
    resolvedRate: '96.1%',
    csat: '4.85',
    csatReviews: '142 valoraciones',
    firstResponse: '16 min',
    firstResponsePct: 68,
    resolutionTime: '3.9 hrs',
    resolutionPct: 74,
    slaConformity: '98.6%',
    quarterlyRatio: '96.8%',
    bars: [
      { month: 'OCT', inPct: 54, outPct: 50, inVal: 24, outVal: 22 },
      { month: 'NOV', inPct: 76, outPct: 73, inVal: 36, outVal: 35 },
      { month: 'DIC', inPct: 88, outPct: 84, inVal: 42, outVal: 40 },
      { month: 'ENE', inPct: 70, outPct: 69, inVal: 35, outVal: 34 },
      { month: 'FEB', inPct: 82, outPct: 80, inVal: 40, outVal: 39 },
      { month: 'MAR', inPct: 96, outPct: 93, inVal: 45, outVal: 44, active: true },
    ],
  },
  '365': {
    orgsDelta: '+16 año',
    activeMesh: '36 Activas en malla',
    requests: 44,
    requestsNote: '9 revisión · 35 asignadas',
    resolved: 412,
    resolvedRate: '97.2%',
    csat: '4.9',
    csatReviews: '386 valoraciones',
    firstResponse: '15 min',
    firstResponsePct: 75,
    resolutionTime: '3.4 hrs',
    resolutionPct: 80,
    slaConformity: '99.1%',
    quarterlyRatio: '97.4%',
    bars: [
      { month: 'OCT', inPct: 68, outPct: 65, inVal: 60, outVal: 57 },
      { month: 'NOV', inPct: 74, outPct: 72, inVal: 66, outVal: 64 },
      { month: 'DIC', inPct: 92, outPct: 90, inVal: 82, outVal: 80 },
      { month: 'ENE', inPct: 71, outPct: 70, inVal: 63, outVal: 62 },
      { month: 'FEB', inPct: 81, outPct: 79, inVal: 72, outVal: 70 },
      { month: 'MAR', inPct: 95, outPct: 94, inVal: 86, outVal: 85, active: true },
    ],
  },
};

export const ResumenCrmView: React.FC = () => {
  const { organizations, tickets, navigateToCrm, showToast, downloadCsv } = useApp();
  const [period, setPeriod] = useState<PeriodKey>('30');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoOrg, setVideoOrg] = useState('Parque Natural Sierra Verde');
  const [callScheduled, setCallScheduled] = useState(false);
  const [surveyResent, setSurveyResent] = useState(false);

  const stats = PERIOD_STATS[period];
  const orgTotalCount = 33 + organizations.length; // 38 initially
  const openTickets = tickets.filter((t) => t.status !== 'Cerrada' && t.status !== 'Resuelta');

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* Top Context Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-mono text-[11px] text-secondary uppercase tracking-widest font-semibold">
              TELEMETRÍA CRM // V3.2-LORA
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-outline-variant" />
            <span className="font-mono text-[11px] text-on-surface-variant">
              SINK_GATEWAY: ONLINE (CH-04)
            </span>
          </div>
          <h2 className="text-[24px] text-primary font-bold tracking-tight">
            Resumen General CRM y Gestión de Relaciones
          </h2>
          <p className="text-[14px] text-on-surface-variant max-w-3xl">
            Supervisión en tiempo real de clientes, organizaciones, solicitudes administrativas e incidencias de servicio en entornos protegidos.
          </p>
        </div>

        {/* Actions & Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center no-print">
          <div className="relative bg-surface-container-low rounded shadow-sm flex items-center px-2.5 py-1.5 border border-outline-variant/20">
            <span className="material-symbols-outlined text-[18px] text-secondary mr-1">
              calendar_today
            </span>
            <select
              aria-label="Seleccionar periodo"
              value={period}
              onChange={(e) => {
                const next = e.target.value as PeriodKey;
                setPeriod(next);
                showToast('date_range', `Métricas actualizadas para periodo de ${next} días.`);
              }}
              className="bg-transparent text-[12px] font-semibold text-primary focus:outline-none cursor-pointer pr-2"
            >
              <option value="30">Últimos 30 días</option>
              <option value="90">Último trimestre</option>
              <option value="365">Año en curso</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `informe_crm_${period}d.csv`,
                ['Organización', 'Tipo', 'Nodos LoRa', 'Estado', 'CSAT', 'Responsable'],
                organizations.map((o) => [
                  o.name,
                  o.type,
                  o.nodesCount,
                  o.status,
                  o.csat,
                  o.accountOwner,
                ])
              )
            }
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold rounded shadow-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">download</span>
            <span>Exportar Informe CRM</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToCrm('seguimiento-de-incidencias')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-error text-on-error hover:bg-primary-container text-[12px] font-semibold rounded shadow-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_alert</span>
            <span>+ Registrar Incidencia</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToCrm('clientes-y-organizaciones')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-secondary text-on-secondary hover:bg-primary text-[12px] font-semibold rounded shadow-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_business</span>
            <span>+ Nueva Organización</span>
          </button>
        </div>
      </div>

      {/* KPI Grid (6 metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
        <div
          onClick={() => navigateToCrm('clientes-y-organizaciones')}
          className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between cursor-pointer hover:bg-surface-container-low transition-colors border border-outline-variant/15"
        >
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Organizaciones</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">domain</span>
          </div>
          <div className="flex items-baseline gap-2 my-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">{orgTotalCount}</span>
            <span className="font-mono text-[11px] text-on-tertiary-container font-bold">
              {stats.orgsDelta}
            </span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px]">{stats.activeMesh}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-on-tertiary-container tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container" />
              84%
            </span>
          </div>
        </div>

        <div
          onClick={() => navigateToCrm('contactos-y-usuarios')}
          className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between cursor-pointer hover:bg-surface-container-low transition-colors border border-outline-variant/15"
        >
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Contactos Clave</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">groups</span>
          </div>
          <div className="flex items-baseline gap-2 my-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">184</span>
            <span className="font-mono text-[11px] text-secondary">Mesh Users</span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px] truncate">Operadores &amp; Guardas</span>
            <span className="material-symbols-outlined text-[16px] text-outline">verified_user</span>
          </div>
        </div>

        <div
          onClick={() => navigateToCrm('solicitudes-y-atencion')}
          className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between cursor-pointer hover:bg-surface-container-low transition-colors border border-outline-variant/15"
        >
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Solicitudes Pend.</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">
              contact_support
            </span>
          </div>
          <div className="flex items-baseline gap-2 my-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">
              {stats.requests}
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant">en cola</span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px]">{stats.requestsNote}</span>
            <span className="w-2 h-2 rounded-full bg-secondary-container" />
          </div>
        </div>

        <div
          onClick={() => navigateToCrm('seguimiento-de-incidencias')}
          className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between cursor-pointer hover:bg-surface-container-low transition-colors border border-outline-variant/15"
        >
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-error">
              Incidencias Serv.
            </span>
            <span className="material-symbols-outlined text-[20px] text-error">warning</span>
          </div>
          <div className="flex items-baseline gap-2 my-0.5">
            <span className="text-[30px] text-error font-bold tabular-nums">
              {openTickets.length + 3}
            </span>
            <span className="px-1.5 py-0.5 bg-error-container text-on-error-container text-[11px] rounded uppercase font-bold">
              2 Alta
            </span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px]">3 de prioridad media</span>
            <span className="font-mono text-[11px] text-error">0 Críticas</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Casos Resueltos</span>
            <span className="material-symbols-outlined text-[20px] text-on-tertiary-container">
              task_alt
            </span>
          </div>
          <div className="flex items-baseline gap-2 my-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">
              {stats.resolved}
            </span>
            <span className="font-mono text-[11px] text-on-tertiary-container font-bold tabular-nums">
              {stats.resolvedRate}
            </span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px]">Cierre periodo</span>
            <span className="material-symbols-outlined text-[16px] text-on-tertiary-container">
              trending_up
            </span>
          </div>
        </div>

        <div
          onClick={() => navigateToCrm('satisfaccion-y-feedback')}
          className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between cursor-pointer hover:bg-surface-container-low transition-colors border border-outline-variant/15"
        >
          <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Índice CSAT</span>
            <span className="material-symbols-outlined text-[20px] text-secondary">thumb_up</span>
          </div>
          <div className="flex items-baseline gap-1.5 my-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">{stats.csat}</span>
            <span className="font-mono text-[11px] text-on-surface-variant">/ 5.0</span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant pt-1.5">
            <span className="text-[12px]">{stats.csatReviews}</span>
            <div className="flex text-secondary">
              {[1, 2, 3, 4].map((s) => (
                <span key={s} className="material-symbols-outlined material-symbols-filled text-[14px]">
                  star
                </span>
              ))}
              <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                star_half
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Central Analytics Grid (3 charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart 1: Customer Segmentation Donut */}
        <div className="lg:col-span-4 bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] text-primary font-bold">Distribución de Clientes</h3>
              <span className="text-[12px] text-on-surface-variant">
                Por tipología operativa de predio
              </span>
            </div>
            <span className="px-2 py-0.5 bg-surface-container-low font-mono text-[11px] rounded text-primary font-bold tabular-nums">
              {orgTotalCount} TOTAL
            </span>
          </div>

          <div className="flex items-center justify-center my-2 relative">
            <svg
              aria-label="Gráfico de distribución circular de organizaciones"
              className="w-40 h-40 transform -rotate-90"
              viewBox="0 0 160 160"
            >
              <circle
                className="text-surface-container-high"
                cx="80"
                cy="80"
                fill="transparent"
                r="60"
                stroke="currentColor"
                strokeWidth="20"
              />
              <circle
                className="text-secondary"
                cx="80"
                cy="80"
                fill="transparent"
                r="60"
                stroke="currentColor"
                strokeDasharray="169.6 377"
                strokeDashoffset="0"
                strokeWidth="20"
              />
              <circle
                className="text-primary-container"
                cx="80"
                cy="80"
                fill="transparent"
                r="60"
                stroke="currentColor"
                strokeDasharray="94.2 377"
                strokeDashoffset="-169.6"
                strokeWidth="20"
              />
              <circle
                className="text-secondary-container"
                cx="80"
                cy="80"
                fill="transparent"
                r="60"
                stroke="currentColor"
                strokeDasharray="67.8 377"
                strokeDashoffset="-263.8"
                strokeWidth="20"
              />
              <circle
                className="text-on-tertiary-container"
                cx="80"
                cy="80"
                fill="transparent"
                r="60"
                stroke="currentColor"
                strokeDasharray="45.2 377"
                strokeDashoffset="-331.6"
                strokeWidth="20"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[24px] text-primary font-bold tabular-nums">100%</span>
              <span className="font-mono text-[11px] text-on-surface-variant uppercase">
                Malla CRM
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-3">
            {[
              { color: 'bg-secondary', label: 'Parques Naturales', val: '45% (17)' },
              { color: 'bg-primary-container', label: 'Reservas Ecológicas', val: '25% (10)' },
              { color: 'bg-secondary-container', label: 'Playas & Zonas Costeras', val: '18% (7)' },
              { color: 'bg-on-tertiary-container', label: 'Centros Recreativos Privados', val: '12% (4)' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${row.color}`} />
                  <span className="text-on-surface">{row.label}</span>
                </div>
                <span className="font-mono text-[11px] text-primary font-bold tabular-nums">
                  {row.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Evolution of Incidents & Requests */}
        <div className="lg:col-span-5 bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h3 className="text-[16px] text-primary font-bold">Evolución de Casos y Soporte</h3>
              <span className="text-[12px] text-on-surface-variant">
                Comparativa mensual: Ingresadas vs. Resueltas
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary-container" />
                Ingresadas
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-sm bg-secondary" />
                Resueltas
              </span>
            </div>
          </div>

          <div className="w-full h-48 flex items-end justify-between gap-2 pt-4 px-1">
            {stats.bars.map((b) => (
              <div
                key={b.month}
                className="flex-1 flex flex-col items-center h-full justify-end gap-1 group"
              >
                <span className="font-mono text-[10px] text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                  {b.inVal}/{b.outVal}
                </span>
                <div className="w-full flex items-end justify-center gap-1 h-36">
                  <div
                    className="w-1/2 bg-primary-container rounded-t transition-all duration-300"
                    style={{ height: `${b.inPct}%` }}
                    title={`${b.month}: ${b.inVal} Ingresadas`}
                  />
                  <div
                    className="w-1/2 bg-secondary rounded-t transition-all duration-300"
                    style={{ height: `${b.outPct}%` }}
                    title={`${b.month}: ${b.outVal} Resueltas`}
                  />
                </div>
                <span
                  className={`font-mono text-[11px] ${
                    b.active ? 'text-secondary font-bold' : 'text-on-surface-variant'
                  }`}
                >
                  {b.month}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-surface-container-low p-2.5 rounded mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-on-tertiary-container">
                speed
              </span>
              <span className="text-[12px] text-on-surface">
                Ratio medio de resolución en el periodo:
              </span>
            </div>
            <span className="font-mono text-[12px] font-bold text-on-tertiary-container tabular-nums">
              {stats.quarterlyRatio}
            </span>
          </div>
        </div>

        {/* Chart 3: Response Times & Satisfaction Metrics */}
        <div className="lg:col-span-3 bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div>
            <h3 className="text-[16px] text-primary font-bold">Tiempos y Calidad</h3>
            <span className="text-[12px] text-on-surface-variant">SLA de soporte en campo</span>
          </div>

          <div className="space-y-4 my-3">
            <div className="p-3 bg-surface-container-low rounded">
              <div className="flex items-center justify-between text-on-surface-variant mb-1">
                <span className="text-[11px] font-bold uppercase">1ª Respuesta</span>
                <span className="material-symbols-outlined text-[18px] text-secondary">timer</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-[22px] text-primary font-bold tabular-nums">
                  {stats.firstResponse}
                </span>
                <span className="font-mono text-[11px] text-on-tertiary-container">SLA &lt; 30m</span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-300"
                  style={{ width: `${stats.firstResponsePct}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-surface-container-low rounded">
              <div className="flex items-center justify-between text-on-surface-variant mb-1">
                <span className="text-[11px] font-bold uppercase">Resolución Técnica</span>
                <span className="material-symbols-outlined text-[18px] text-secondary">build</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-[22px] text-primary font-bold tabular-nums">
                  {stats.resolutionTime}
                </span>
                <span className="font-mono text-[11px] text-on-tertiary-container">Meta &lt; 6h</span>
              </div>
              <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-on-tertiary-container h-full rounded-full transition-all duration-300"
                  style={{ width: `${stats.resolutionPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between text-[12px] text-on-surface-variant">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-secondary">
                check_circle
              </span>
              Conforme SLA
            </span>
            <span className="font-mono text-[12px] font-bold text-primary tabular-nums">
              {stats.slaConformity}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Two-Column Operational Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Recent Activities */}
        <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                history_edu
              </span>
              <div>
                <h3 className="text-[16px] text-primary font-bold">
                  Actividades e Interacciones Recientes
                </h3>
                <span className="text-[12px] text-on-surface-variant">
                  Bitácora de contactos y gestiones con administradores
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateToCrm('comunicaciones-e-historial')}
              className="text-[12px] font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
            >
              Ver Historial Completo →
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              {
                icon: 'phone_in_talk',
                iconWrap: 'bg-secondary/10 text-secondary',
                org: 'Parque Natural Sierra Verde',
                channel: 'Llamada',
                desc: 'Visita de soporte preventivo programada',
                contact: 'María Fernanda López',
                owner: 'Lic. Roberto Sánchez',
                time: 'Hoy 11:42',
                status: 'Agendada',
                statusTone: 'bg-tertiary-fixed/30 text-on-tertiary-fixed-variant',
              },
              {
                icon: 'groups_3',
                iconWrap: 'bg-primary-container text-surface',
                org: 'Reserva Ecológica Los Pinos',
                channel: 'Reunión Presencial',
                desc: 'Confirmación de ampliación de cobertura LoRa (3 repetidores)',
                contact: 'Carlos Hernández',
                owner: 'Ing. Javier Morales',
                time: 'Ayer 16:15',
                status: 'Aprobada',
                statusTone: 'bg-secondary-fixed/40 text-on-secondary-fixed-variant',
              },
              {
                icon: 'mail',
                iconWrap: 'bg-secondary-container text-on-secondary-container',
                org: 'Administración Playa Azul',
                channel: 'Correo Electrónico',
                desc: 'Reemplazo de batería en nodo CS-003 coordinado con cuadrilla',
                contact: 'Ana Sofía Martínez',
                owner: 'Lic. Roberto Sánchez',
                time: '24 Mar 09:30',
                status: 'Cerrada',
                statusTone: 'bg-surface-container-high text-on-surface-variant',
              },
            ].map((item) => (
              <div
                key={item.org}
                onClick={() => navigateToCrm('comunicaciones-e-historial')}
                className="p-3.5 bg-surface-container-low rounded hover:bg-surface-container transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded flex items-center justify-center shrink-0 ${item.iconWrap}`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] text-primary font-bold truncate">{item.org}</span>
                      <span className="px-1.5 py-0.5 bg-surface-container font-mono text-[11px] rounded text-on-surface-variant">
                        {item.channel}
                      </span>
                    </div>
                    <p className="text-[13px] text-on-surface mt-0.5">{item.desc}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-[12px] text-on-surface-variant flex-wrap">
                      <span>
                        Contacto: <strong className="text-on-surface">{item.contact}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Resp: <strong className="text-on-surface">{item.owner}</strong>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0">
                  <span className="font-mono text-[11px] text-on-surface-variant">{item.time}</span>
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded font-bold uppercase mt-1 ${item.statusTone}`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Priority Attention & Quick Support Tools */}
        <div className="lg:col-span-5 bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between gap-4 border border-outline-variant/15">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error text-[22px]">
                  notification_important
                </span>
                <div>
                  <h3 className="text-[16px] text-primary font-bold">Atención Prioritaria</h3>
                  <span className="text-[12px] text-on-surface-variant">
                    Casos que requieren seguimiento inmediato
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-error-container text-on-error-container font-mono text-[11px] rounded font-bold">
                {(callScheduled ? 0 : 1) + (surveyResent ? 0 : 1)} PENDIENTES
              </span>
            </div>

            <div className="space-y-3">
              {/* Alert 1 */}
              <div className="p-3.5 bg-surface-container-low rounded border border-secondary/25 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-secondary">
                    Alerta Preventiva Postimplementación
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {callScheduled ? 'Llamada Agendada' : 'En 48h'}
                  </span>
                </div>
                <p className="text-[14px] text-primary font-bold">Reserva Ecológica Los Pinos</p>
                <p className="text-[12px] text-on-surface-variant">
                  Seguimiento de estabilidad de telemetría tras actualización de firmware en gateway central.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCallScheduled(true);
                      showToast(
                        'calendar_month',
                        'Llamada preventiva agendada con Carlos Hernández (Los Pinos).'
                      );
                    }}
                    className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-primary text-[11px] font-bold rounded transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                    {callScheduled ? 'Llamada Confirmada ✓' : 'Agendar Llamada'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToCrm('soporte-postimplementacion')}
                    className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-primary text-[11px] font-bold rounded transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                    Ver Historial
                  </button>
                </div>
              </div>

              {/* Alert 2 */}
              <div className="p-3.5 bg-surface-container-low rounded border border-error/25 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-error">
                    Feedback Pendiente
                  </span>
                  <span className="font-mono text-[11px] text-error font-bold">
                    {surveyResent ? 'Reenviada' : 'Vence Hoy'}
                  </span>
                </div>
                <p className="text-[14px] text-primary font-bold">Centro Recreativo El Roble</p>
                <p className="text-[12px] text-on-surface-variant">
                  Evaluación de satisfacción de servicio tras atención a falsa alarma SOS. Encuesta sin completar.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSurveyResent(true);
                      showToast(
                        'send',
                        'Formulario CSAT reenviado a Ing. Jorge Valdés (El Roble).'
                      );
                    }}
                    className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-primary text-[11px] font-bold rounded transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">send</span>
                    {surveyResent ? 'Encuesta Enviada ✓' : 'Reenviar Formulario'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('call', 'Enlazando extensión directa +52 33 1904 3321 (El Roble)...')
                    }
                    className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-primary text-[11px] font-bold rounded transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">call</span>
                    Marcar Directo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Support Tools */}
          <div className="bg-primary-container p-4 rounded text-surface">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-primary-fixed uppercase tracking-wider font-bold">
                Herramientas Rápidas de Soporte
              </span>
              <span className="material-symbols-outlined text-secondary-container text-[18px]">
                bolt
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                className="flex flex-col items-center justify-center p-3 bg-primary/40 hover:bg-primary rounded text-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-secondary-container text-[24px] mb-1">
                  video_call
                </span>
                <span className="text-[12px] text-surface font-bold">Iniciar Videollamada</span>
                <span className="font-mono text-[11px] text-on-primary-container mt-0.5">
                  Sala Encriptada
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  showToast('file_present', 'Generando Ficha Resumen PDF Ejecutiva.');
                }}
                className="flex flex-col items-center justify-center p-3 bg-primary/40 hover:bg-primary rounded text-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-secondary-container text-[24px] mb-1">
                  file_present
                </span>
                <span className="text-[12px] text-surface font-bold">Ficha Resumen</span>
                <span className="font-mono text-[11px] text-on-primary-container mt-0.5">
                  PDF Ejecutivo
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Sala de Videollamada Encriptada */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-container">
                  video_call
                </span>
                <h3 className="text-[15px] font-bold">Sala Encriptada de Soporte Técnico</h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Organización Invitada
                </label>
                <select
                  value={videoOrg}
                  onChange={(e) => setVideoOrg(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name} ({o.contactName})
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-3 bg-surface-container-low rounded font-mono text-[11px] text-primary space-y-1">
                <div>Canal WebRTC E2EE: CLIC-MEET-915-A4</div>
                <div>Cifrado: DTLS-SRTP + AES-256</div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    showToast(
                      'video_call',
                      `Sala encriptada abierta e invitación enviada a ${videoOrg}.`
                    );
                  }}
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
                >
                  Abrir Sala &amp; Enviar Enlace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
