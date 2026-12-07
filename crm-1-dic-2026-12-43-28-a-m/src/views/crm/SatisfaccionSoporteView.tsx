import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const SatisfaccionSoporteView: React.FC<{ initialFocus?: 'feedback' | 'support' }> = ({
  initialFocus = 'feedback',
}) => {
  const {
    feedbacks,
    addFeedback,
    schedules,
    addSchedule,
    fieldVisits,
    organizations,
    downloadCsv,
    showToast,
  } = useApp();

  const [surveyModalOpen, setSurveyModalOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [proactiveDone, setProactiveDone] = useState<Record<string, boolean>>({});

  // Survey modal state
  const [surveyOrg, setSurveyOrg] = useState(organizations[0]?.name ?? 'Parque Natural Sierra Verde');
  const [surveyAuthor, setSurveyAuthor] = useState('');
  const [surveyStars, setSurveyStars] = useState(5);
  const [surveyQuote, setSurveyQuote] = useState('');

  // Visit modal state
  const [visitOrg, setVisitOrg] = useState(organizations[0]?.name ?? 'Parque Natural Sierra Verde');
  const [visitDate, setVisitDate] = useState('22 Nov 2025');
  const [visitHardware, setVisitHardware] = useState('2 Repetidores · 8 Botones SOS');

  const handleGenerateSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    addFeedback({
      id: `fb-${Date.now()}`,
      orgName: surveyOrg,
      author: surveyAuthor.trim() || 'Coordinación Operativa',
      stars: surveyStars,
      sentiment: surveyStars >= 5 ? 'Positivo' : surveyStars === 4 ? 'Sugerencia' : 'Oportunidad',
      quote:
        surveyQuote.trim() ||
        '“Encuesta post-atención generada y completada con evaluación favorable del enlace LoRa.”',
      channel: 'Portal Encuesta CRM',
      timeAgo: 'Hace un momento',
    });
    setSurveyModalOpen(false);
    setSurveyAuthor('');
    setSurveyQuote('');
    showToast('quiz', `Encuesta CSAT registrada y enviada para ${surveyOrg}.`);
  };

  const handleScheduleVisit = (e: React.FormEvent) => {
    e.preventDefault();
    addSchedule({
      id: `ps-${Date.now()}`,
      orgName: visitOrg,
      hardwareSummary: visitHardware,
      icon: 'forest',
      implementedAt: 'Oct 2025',
      nextReview: visitDate,
      dueNote: 'Programada',
      status: 'Óptimo',
    });
    setVisitModalOpen(false);
    showToast('calendar_add_on', `Visita preventiva programada para ${visitOrg} (${visitDate}).`);
  };

  return (
    <div className="flex flex-col w-full gap-y-6">
      {/* Header & Critical Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-surface-container-lowest p-6 rounded shadow-sm border border-outline-variant/15">
        <div className="flex flex-col max-w-3xl">
          <div className="flex items-center gap-2 text-on-surface-variant font-mono text-[11px] uppercase tracking-wider mb-0.5">
            <span className="inline-block w-2 h-2 rounded-full bg-tertiary-container" />
            <span>Módulo Calidad · QA-TEL-2025</span>
            <span className="text-outline-variant">/</span>
            <span>
              {initialFocus === 'support'
                ? 'Soporte Técnico Postimplementación'
                : 'Red LoRa Central'}
            </span>
          </div>
          <h2 className="text-[24px] font-bold text-primary tracking-tight">
            {initialFocus === 'support'
              ? 'Soporte Postimplementación y Mantenimiento Preventivo'
              : 'Satisfacción del Cliente y Soporte Postimplementación'}
          </h2>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Evaluación de la experiencia de servicio, encuestas de calidad, seguimiento preventivo y fidelización de organizaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSurveyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold hover:bg-primary transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">quiz</span>
            <span>Generar Encuesta</span>
          </button>
          <button
            type="button"
            onClick={() => setVisitModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container text-surface rounded text-[12px] font-semibold hover:bg-primary transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
            <span>Programar Visita</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'reporte_csat_nps_clic_seguro.csv',
                ['Organización', 'Autor', 'Estrellas', 'Sentimiento', 'Canal', 'Fecha'],
                feedbacks.map((f) => [
                  f.orgName,
                  f.author,
                  f.stars,
                  f.sentiment,
                  f.channel,
                  f.timeAgo,
                ])
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors rounded text-[12px] font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">
              file_download
            </span>
            <span>Reporte CSAT/NPS</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Calificación Global CSAT
            </span>
            <span className="p-1 bg-tertiary-fixed/20 text-on-tertiary-fixed-variant rounded flex items-center">
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </span>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-[32px] text-primary font-bold tabular-nums">4.8</span>
            <span className="font-mono text-[13px] text-on-surface-variant">/ 5.0</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4].map((s) => (
                <span key={s} className="material-symbols-outlined material-symbols-filled text-[16px]">
                  star
                </span>
              ))}
              <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                star_half
              </span>
              <span className="ml-1.5 font-mono text-[11px] font-bold text-on-surface tabular-nums">
                96%
              </span>
            </div>
            <span className="text-[12px] text-on-surface-variant">
              Evaluaciones plenamente favorables
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Net Promoter Score (NPS)
            </span>
            <span className="p-1 bg-secondary-fixed/30 text-on-secondary-fixed-variant rounded flex items-center">
              <span className="material-symbols-outlined text-[18px]">loyalty</span>
            </span>
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-[32px] text-secondary font-bold tabular-nums">+74</span>
            <span className="text-[11px] px-2 py-0.5 bg-tertiary-fixed text-on-tertiary-fixed font-bold rounded uppercase">
              Excelente
            </span>
          </div>
          <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
            <span>
              Promotores: <strong className="text-on-surface font-semibold">81%</strong>
            </span>
            <span>
              Detractores: <strong className="text-on-surface font-semibold">7%</strong>
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Tasa de Continuidad LoRa
            </span>
            <span className="p-1 bg-tertiary-fixed/20 text-on-tertiary-fixed-variant rounded flex items-center">
              <span className="material-symbols-outlined text-[18px]">cached</span>
            </span>
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-[32px] text-primary font-bold tabular-nums">98.2%</span>
            <span className="font-mono text-[11px] text-tertiary-container flex items-center font-bold">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span>+1.4%
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-tertiary-container h-full rounded-full" style={{ width: '98.2%' }} />
          </div>
          <span className="text-[12px] text-on-surface-variant mt-1">
            Retención anual institucional
          </span>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Soporte y Nodos al Día
            </span>
            <span className="p-1 bg-surface-container-high text-primary rounded flex items-center">
              <span className="material-symbols-outlined text-[18px]">build_circle</span>
            </span>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-[32px] text-primary font-bold tabular-nums">
              36<span className="text-on-surface-variant font-normal text-[18px]">/38</span>
            </span>
            <span className="font-mono text-[13px] text-on-surface-variant font-bold tabular-nums">
              (94.7%)
            </span>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-on-surface-variant">2 entidades en ventana</span>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
              1 Próxima
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Star breakdown + Sentiment + Feedback */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col border border-outline-variant/15">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h3 className="text-[16px] font-bold text-primary">
                  Módulo de Evaluaciones y Feedback
                </h3>
                <span className="text-[12px] text-on-surface-variant">
                  Distribución basada en {139 + feedbacks.length} respuestas validadas
                </span>
              </div>
              <span className="p-1.5 bg-surface-container text-primary rounded">
                <span className="material-symbols-outlined text-[20px]">insights</span>
              </span>
            </div>

            <div className="space-y-2 mt-2">
              {[
                { label: '5 ★', pct: 82, color: 'bg-tertiary-container', textClass: 'text-on-surface' },
                { label: '4 ★', pct: 14, color: 'bg-secondary', textClass: 'text-on-surface' },
                { label: '3 ★', pct: 4, color: 'bg-amber-500', textClass: 'text-on-surface' },
                { label: '1-2 ★', pct: 0, color: 'bg-error', textClass: 'text-on-surface-variant' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-2.5">
                  <span className={`font-mono text-[11px] w-14 ${row.textClass}`}>{row.label}</span>
                  <div className="flex-1 bg-surface-container-high h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${row.color} h-full rounded-full transition-all duration-500`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold w-10 text-right tabular-nums ${row.textClass}`}
                  >
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>

            {/* Sentiment Classification */}
            <div className="mt-5 bg-surface-container-low p-3 rounded">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Análisis de Sentimiento
                </span>
                <span className="font-mono text-[11px] text-secondary font-bold">
                  Últimos 30 días
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-surface-container-lowest p-2 rounded shadow-sm">
                  <span className="font-mono text-[14px] font-bold text-tertiary-container block tabular-nums">
                    89%
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant">Positivo</span>
                </div>
                <div className="bg-surface-container-lowest p-2 rounded shadow-sm">
                  <span className="font-mono text-[14px] font-bold text-secondary block tabular-nums">
                    9%
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant">
                    Sugerencia
                  </span>
                </div>
                <div className="bg-surface-container-lowest p-2 rounded shadow-sm">
                  <span className="font-mono text-[14px] font-bold text-amber-700 block tabular-nums">
                    2%
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant">
                    Oportunidad
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Feedback */}
          <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col flex-1 border border-outline-variant/15">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">forum</span>
                <h3 className="text-[16px] font-bold text-primary">Retroalimentación Directa</h3>
              </div>
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {feedbacks.length} Nuevas
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {feedbacks.map((fb) => (
                <div key={fb.id} className="p-4 bg-surface-container-low rounded flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-[14px] text-primary font-bold">{fb.orgName}</span>
                      <span className="text-[12px] text-on-surface-variant">{fb.author}</span>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <div className="flex items-center text-amber-500">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={`material-symbols-outlined text-[16px] ${
                              n <= fb.stars ? 'material-symbols-filled' : 'text-surface-variant'
                            }`}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span
                        className={`text-[10px] mt-1 px-2 py-0.5 rounded font-semibold uppercase ${
                          fb.sentiment === 'Positivo'
                            ? 'bg-tertiary-fixed/30 text-on-tertiary-fixed-variant'
                            : 'bg-secondary-fixed/40 text-on-secondary-fixed-variant'
                        }`}
                      >
                        {fb.sentiment}
                      </span>
                    </div>
                  </div>
                  <p className="text-[12px] text-on-surface italic mt-0.5">{fb.quote}</p>
                  <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] pt-1">
                    <span>{fb.channel}</span>
                    <span>{fb.timeAgo}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Preventive Matrix + Field Visits + Continuity Alerts */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Preventive Maintenance Matrix */}
          <div className="bg-surface-container-lowest p-6 rounded shadow-sm border border-outline-variant/15">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 gap-2">
              <div>
                <h3 className="text-[16px] font-bold text-primary">
                  Matriz de Seguimiento Técnico Postimplementación
                </h3>
                <span className="text-[12px] text-on-surface-variant">
                  Inspección de hardware LoRa, autonomía de baterías y nivel RSSI
                </span>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-0.5 bg-surface-container text-primary rounded font-semibold self-start sm:self-center">
                Q4 - 2025
              </span>
            </div>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="bg-primary text-on-primary font-semibold">
                    <th className="py-2.5 px-4 rounded-l">Organización / Sitio</th>
                    <th className="py-2.5 px-3">Implementación</th>
                    <th className="py-2.5 px-3">Próxima Revisión</th>
                    <th className="py-2.5 px-4 rounded-r text-center">Estado del Servicio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  {schedules.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-surface-container transition-colors ${
                        idx % 2 === 1 ? 'bg-surface-container-low' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`material-symbols-outlined text-[18px] ${
                              item.status === 'Atención Preventiva'
                                ? 'text-amber-700'
                                : 'text-secondary'
                            }`}
                          >
                            {item.icon}
                          </span>
                          <span className="text-[13px] text-on-surface font-semibold">
                            {item.orgName}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-on-surface-variant ml-6 block">
                          {item.hardwareSummary}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-on-surface">
                        {item.implementedAt}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            item.status === 'Atención Preventiva'
                              ? 'text-amber-700'
                              : 'text-on-surface'
                          }`}
                        >
                          {item.nextReview}
                        </span>
                        <span
                          className={`block text-[11px] ${
                            item.status === 'Atención Preventiva'
                              ? 'text-amber-800 font-bold'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {item.dueNote}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                            item.status === 'Atención Preventiva'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-tertiary-fixed text-on-tertiary-fixed'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {item.status === 'Atención Preventiva' ? 'warning' : 'check_circle'}
                          </span>
                          <span>{item.status}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Field Visits */}
          <div className="bg-surface-container-lowest p-6 rounded shadow-sm border border-outline-variant/15">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">
                  assignment
                </span>
                <h3 className="text-[16px] font-bold text-primary">
                  Registro de Visitas Técnicas de Campo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  showToast('download', 'Generando Bitácora PDF de visitas técnicas.');
                }}
                className="inline-flex items-center gap-1 text-secondary hover:text-primary text-[11px] font-bold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Descargar Bitácora PDF</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {fieldVisits.map((v) => (
                <div
                  key={v.id}
                  className="p-3.5 bg-surface-container-low rounded flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-secondary font-bold">
                        {v.id}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        {v.date}
                      </span>
                    </div>
                    <h4 className="text-[14px] text-primary font-bold mt-1">{v.title}</h4>
                    <p className="text-[12px] text-on-surface-variant mt-1">{v.description}</p>
                  </div>
                  <div className="mt-3 pt-2 flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-1 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">engineering</span>
                      {v.engineer}
                    </span>
                    <span className="text-[11px] text-tertiary-container font-semibold">
                      {v.validation}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Continuity Alerts */}
          <div className="bg-surface-container-lowest p-6 rounded shadow-sm border border-outline-variant/15">
            <div className="flex items-center justify-between pb-2 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-amber-700">
                  notification_important
                </span>
                <h3 className="text-[16px] font-bold text-primary">
                  Fidelización y Alertas de Continuidad
                </h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 bg-amber-100 text-amber-900 rounded font-bold">
                2 Organizaciones Inactivas
              </span>
            </div>
            <p className="text-[12px] text-on-surface-variant mb-3">
              Entidades asociadas sin registro de incidencias, pruebas de enlace o interacción con el soporte en más de 60 días continuos.
            </p>
            <div className="space-y-2.5">
              {[
                {
                  id: 'la-esperanza',
                  icon: 'cabin',
                  name: 'Refugio Forestal La Esperanza',
                  note: '68 días sin reporte · Telemetría remota activa',
                },
                {
                  id: 'san-jeronimo',
                  icon: 'holiday_village',
                  name: 'Campamento Turístico San Jerónimo',
                  note: '62 días sin reporte · Nodo Gateway estable',
                },
              ].map((org) => (
                <div
                  key={org.id}
                  className="p-3 bg-surface-container-low rounded flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[18px]">{org.icon}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[13px] text-primary font-bold">{org.name}</span>
                      <span className="font-mono text-[11px] text-amber-800">{org.note}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProactiveDone((prev) => ({ ...prev, [org.id]: true }));
                      showToast(
                        'outgoing_mail',
                        `Contacto proactivo de fidelización programado para ${org.name}.`
                      );
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      proactiveDone[org.id]
                        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                        : 'bg-secondary text-on-secondary hover:bg-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {proactiveDone[org.id] ? 'check' : 'outgoing_mail'}
                    </span>
                    <span>
                      {proactiveDone[org.id] ? 'Contacto Programado' : 'Agendar Contacto Proactivo'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Generar Encuesta */}
      {surveyModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleGenerateSurvey}
            className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Generar Encuesta CSAT / NPS</h3>
              <button
                type="button"
                onClick={() => setSurveyModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Organización Destino
                </label>
                <select
                  value={surveyOrg}
                  onChange={(e) => setSurveyOrg(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Contacto Evaluador
                </label>
                <input
                  type="text"
                  value={surveyAuthor}
                  onChange={(e) => setSurveyAuthor(e.target.value)}
                  placeholder="Ej. Ing. Jorge Valdés · El Roble"
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Calificación Inicial
                </label>
                <select
                  value={surveyStars}
                  onChange={(e) => setSurveyStars(Number(e.target.value))}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                >
                  <option value={5}>5 Estrellas — Excelente</option>
                  <option value={4}>4 Estrellas — Muy Bueno</option>
                  <option value={3}>3 Estrellas — Regular</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Comentario / Feedback
                </label>
                <textarea
                  rows={3}
                  value={surveyQuote}
                  onChange={(e) => setSurveyQuote(e.target.value)}
                  placeholder="Observaciones del cliente sobre el servicio LoRa..."
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSurveyModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
                >
                  Registrar Encuesta
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Programar Visita */}
      {visitModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleVisit}
            className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Programar Visita Técnica Preventiva</h3>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Organización
                </label>
                <select
                  value={visitOrg}
                  onChange={(e) => setVisitOrg(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Fecha Programada
                </label>
                <input
                  type="text"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px] font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Infraestructura a Revisar
                </label>
                <input
                  type="text"
                  value={visitHardware}
                  onChange={(e) => setVisitHardware(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setVisitModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
                >
                  Confirmar Visita
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
