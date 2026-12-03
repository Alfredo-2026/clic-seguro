import { useState } from 'react';
import { MaterialIcon } from '../MaterialIcon';

export function ObjetivosSection() {
  const objectives = [
    {
      code: 'OE-01',
      icon: 'radar',
      iconColor: 'text-turquoise-dark',
      title: 'Nodos, cobertura y alertas',
      description:
        'Comprobar que el operador localice el estado de nodos, cobertura y alertas sin confundir información simulada con datos reales.',
      spanTwo: false,
    },
    {
      code: 'OE-02',
      icon: 'business_center',
      iconColor: 'text-tech-blue',
      title: 'Organizaciones e incidencias',
      description:
        'Verificar que el personal de atención registre y consulte organizaciones, contactos, solicitudes e incidencias.',
      spanTwo: false,
    },
    {
      code: 'OE-03',
      icon: 'warehouse',
      iconColor: 'text-navy-deep',
      title: 'Compras, stock y mantenimiento',
      description:
        'Comprobar que el personal administrativo localice órdenes de compra, existencias, proveedores y tareas de mantenimiento.',
      spanTwo: false,
    },
    {
      code: 'OE-04',
      icon: 'account_tree',
      iconColor: 'text-turquoise-dark',
      title: 'Continuidad entre módulos',
      description:
        'Evaluar la continuidad de tareas que requieren consultar dos o tres módulos sin perder contexto.',
      spanTwo: false,
    },
    {
      code: 'OE-05',
      icon: 'troubleshoot',
      iconColor: 'text-warning',
      title: 'Detección de fricciones de uso',
      description:
        'Detectar problemas de navegación, comprensión, accesibilidad visual, respuesta y consistencia a lo largo del ecosistema.',
      spanTwo: true,
    },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Paso 1 de 7 · Definir Objetivos
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Objetivos de Evaluación
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted">
            Propósito rector y metas específicas que guían la evaluación individual e integrada de las tres interfaces.
          </p>
        </div>

        {/* Tarjeta Central: Objetivo General */}
        <div className="bg-navy-deep text-light-on-primary rounded-md p-gutter-lg lg:p-gutter-xl border border-tech-blue shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <MaterialIcon name="flag" className="text-turquoise-soft text-headline-md" />
            <span className="font-label text-label-sm uppercase tracking-wider text-turquoise-soft">
              Objetivo General
            </span>
          </div>
          <p className="font-headline text-headline-md text-light-on-primary text-pretty">
            “Determinar si las tres interfaces permiten a los perfiles previstos localizar información, gestionar alertas o incidencias, atender organizaciones y consultar recursos empresariales relacionados de manera clara, eficiente y consistente.”
          </p>
        </div>

        {/* 5 Objetivos Específicos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {objectives.map((obj) => (
            <article
              key={obj.code}
              className={`bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full ${
                obj.spanTwo ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <MaterialIcon name={obj.icon} className={`${obj.iconColor} text-headline-md`} />
                <span className="font-mono text-mono-sm text-light-on-surface-muted">
                  {obj.code}
                </span>
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface-strong">
                {obj.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface">{obj.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function UsuariosTareasSection() {
  const standardProfiles = [
    {
      title: 'Operador del centro de control',
      module: 'Módulo Web Responsiva',
      icon: 'monitoring',
      iconWrapper: 'bg-turquoise-tint text-turquoise-dark',
      moduleText: 'text-turquoise-dark',
      checkColor: 'text-turquoise',
      tasks: [
        'Consultar dashboard operativo',
        'Localizar un nodo en mapa/lista',
        'Revisar telemetría',
        'Identificar una alerta activa',
        'Actualizar el seguimiento de un incidente',
      ],
    },
    {
      title: 'Administrador CRM / Atención',
      module: 'Módulo CRM',
      icon: 'support_agent',
      iconWrapper: 'bg-light-surface-tint text-tech-blue',
      moduleText: 'text-tech-blue',
      checkColor: 'text-tech-blue',
      tasks: [
        'Buscar una organización',
        'Revisar contactos registrados',
        'Registrar solicitudes de servicio',
        'Consultar incidencias abiertas',
        'Revisar satisfacción y comunicaciones',
      ],
    },
    {
      title: 'Administrador ERP / Compras',
      module: 'Módulo ERP',
      icon: 'inventory_2',
      iconWrapper: 'bg-light-surface-muted text-navy-deep',
      moduleText: 'text-navy-deep',
      checkColor: 'text-navy-deep',
      tasks: [
        'Consultar existencias en almacén',
        'Identificar stock crítico',
        'Revisar proveedores activos',
        'Localizar órdenes de compra',
        'Consultar operaciones de mantenimiento',
      ],
    },
  ];

  const flowSteps = ['Solicitud', 'Instalación', 'Supervisión', 'Soporte'];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
              Paso 2 de 7 · Identificar Usuarios y Tareas
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
              Perfiles de Evaluación y Tareas Clave
            </h1>
          </div>

          <div className="bg-positive-container text-on-positive-container border border-positive/30 rounded-md px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
            <MaterialIcon name="group" className="text-positive text-headline-md" />
            <div>
              <p className="font-label text-label-lg">
                Grupo piloto recomendado: 3 a 5 participantes
              </p>
              <p className="font-label text-label-sm opacity-90">
                Si una persona simula más de un rol, debe documentarse.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {standardProfiles.map((profile) => (
            <article
              key={profile.title}
              className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
            >
              <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-subtle">
                <div className="flex items-center gap-gutter-sm">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${profile.iconWrapper}`}
                  >
                    <MaterialIcon name={profile.icon} className="text-title-lg" />
                  </div>
                  <div>
                    <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                      {profile.title}
                    </h3>
                    <span className={`font-mono text-mono-sm ${profile.moduleText}`}>
                      {profile.module}
                    </span>
                  </div>
                </div>
              </header>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
                {profile.tasks.map((task) => (
                  <li key={task} className="flex items-center gap-gutter-sm">
                    <MaterialIcon name="task_alt" className={`${profile.checkColor} text-title-md`} />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}

          {/* Perfil 4 */}
          <article className="bg-navy-deep text-light-on-primary rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-on-primary/15">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-turquoise text-navy-deep flex items-center justify-center shrink-0">
                  <MaterialIcon name="account_tree" className="text-title-lg" />
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-primary">
                    Responsable / Coordinador
                  </h3>
                  <span className="font-mono text-mono-sm text-turquoise-soft">
                    Flujo Transversal (CRM → ERP → WEB)
                  </span>
                </div>
              </div>
            </header>
            <p className="font-body text-body-lg text-light-on-primary/90">
              Recorrer el proceso completo desde la solicitud de una organización hasta la instalación, supervisión operativa y soporte postimplementación.
            </p>
            <div className="mt-auto pt-gutter-sm flex flex-wrap items-center gap-gutter-xs">
              {flowSteps.map((step, idx) => (
                <div key={step} className="inline-flex items-center gap-gutter-xs">
                  <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-tech-blue text-light-on-primary">
                    {step}
                  </span>
                  {idx < flowSteps.length - 1 && (
                    <MaterialIcon name="arrow_forward" className="text-turquoise-soft text-title-md" />
                  )}
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function CriteriosIndicadoresSection() {
  const kpis = [
    {
      name: 'Eficacia',
      badge: 'Meta piloto',
      badgeStyle: 'bg-positive-container text-on-positive-container',
      value: '≥ 85 %',
      valueStyle: 'font-mono text-mono-lg text-positive tabular-nums',
      description: 'Porcentaje de tareas completadas correctamente.',
      dark: false,
    },
    {
      name: 'Eficiencia',
      badge: 'Objetivo',
      badgeStyle: 'bg-light-surface-tint text-tech-blue',
      value: 'Mediana (s)',
      valueStyle: 'font-mono text-title-lg text-tech-blue tabular-nums',
      description: 'Tiempo por tarea y pasos innecesarios entre iteraciones.',
      dark: false,
    },
    {
      name: 'Errores',
      badge: 'Meta inicial',
      badgeStyle: 'bg-positive-container text-on-positive-container',
      value: '≤ 1 crítico',
      valueStyle: 'font-mono text-mono-lg text-positive tabular-nums',
      description:
        'Errores de navegación, selección, captura o interpretación por participante.',
      dark: false,
    },
    {
      name: 'Aprendizaje',
      badge: 'Objetivo',
      badgeStyle: 'bg-light-surface-tint text-tech-blue',
      value: 'Reducción Δ',
      valueStyle: 'font-mono text-title-lg text-tech-blue',
      description: 'Disminución de tiempo y errores al repetir una tarea.',
      dark: false,
    },
    {
      name: 'Satisfacción',
      badge: 'Meta exploratoria',
      badgeStyle: 'bg-positive-container text-on-positive-container',
      value: '≥ 4.0 / 5',
      valueStyle: 'font-mono text-mono-lg text-positive tabular-nums',
      description: 'Valoración promedio de facilidad y confianza en escala 1 a 5.',
      dark: false,
    },
    {
      name: 'Consistencia',
      badge: 'Objetivo',
      badgeStyle: 'bg-light-surface-tint text-tech-blue',
      value: 'Uniformidad',
      valueStyle: 'font-mono text-title-lg text-tech-blue',
      description: 'Coherencia de nombres, estados, iconos y navegación entre módulos.',
      dark: false,
    },
    {
      name: 'Responsividad',
      badge: 'Objetivo',
      badgeStyle: 'bg-light-surface-tint text-tech-blue',
      value: '3 formatos',
      valueStyle: 'font-mono text-title-lg text-tech-blue',
      description: 'Funcionamiento correcto en escritorio, tableta y móvil.',
      dark: false,
    },
    {
      name: 'Comprensión de datos',
      badge: 'Meta piloto',
      badgeStyle: 'bg-turquoise text-navy-deep',
      value: '100 %',
      valueStyle: 'font-mono text-mono-lg text-turquoise-soft tabular-nums',
      description: 'Participantes distinguen telemetría de prueba de alertas reales.',
      dark: true,
    },
  ];

  const matrix = [
    { criterion: 'Eficacia', indicator: '% tareas completadas (≥ 85 %)' },
    { criterion: 'Eficiencia', indicator: 'Mediana de tiempo y pasos extra' },
    { criterion: 'Errores', indicator: 'Conteo de fallos (≤ 1 crítico)' },
    { criterion: 'Aprendizaje', indicator: 'Mejora entre intento 1 e intento 2' },
    { criterion: 'Satisfacción', indicator: 'Encuesta post-prueba (≥ 4 / 5)' },
    { criterion: 'Consistencia', indicator: 'Auditoría de etiquetas e iconos' },
    { criterion: 'Responsividad', indicator: 'Verificación en 3 resoluciones' },
    { criterion: 'Comprensión de datos', indicator: 'Diferenciación demo vs. real (100 %)' },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
              Paso 3 de 7 · Establecer Criterios e Indicadores
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
              Criterios e Indicadores de Evaluación
            </h1>
          </div>
          <div className="bg-warning-container text-on-warning-container border border-warning/30 rounded px-gutter-md py-gutter-xs flex items-center gap-gutter-xs">
            <MaterialIcon name="info" className="text-warning text-title-md" />
            <span className="font-label text-label-sm">
              Umbrales propuestos como metas piloto (no resultados reales)
            </span>
          </div>
        </div>

        {/* 8 KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {kpis.map((kpi) => (
            <article
              key={kpi.name}
              className={`rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full ${
                kpi.dark
                  ? 'bg-navy-deep text-light-on-primary'
                  : 'bg-light-surface border border-light-outline-subtle'
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-xs">
                <span
                  className={`font-headline text-title-md ${
                    kpi.dark ? 'text-light-on-primary' : 'text-light-on-surface-strong'
                  }`}
                >
                  {kpi.name}
                </span>
                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${kpi.badgeStyle}`}
                >
                  {kpi.badge}
                </span>
              </div>
              <p className={kpi.valueStyle}>{kpi.value}</p>
              <p
                className={`font-body text-body-md ${
                  kpi.dark ? 'text-light-on-primary/85' : 'text-light-on-surface-muted'
                }`}
              >
                {kpi.description}
              </p>
            </article>
          ))}
        </div>

        {/* Matriz de relación Criterio -> Indicador */}
        <div className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm">
          <h3 className="font-headline text-title-lg text-light-on-surface-strong mb-gutter-md">
            Relación Criterios — Indicadores de Medición
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm font-body text-body-md">
            {matrix.map((row) => (
              <div
                key={row.criterion}
                className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-light-surface-muted"
              >
                <span className="font-semibold text-light-on-surface-strong">
                  {row.criterion}
                </span>
                <span className="text-light-on-surface-muted text-right">{row.indicator}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function MetodosSection() {
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});

  const methods = [
    {
      code: 'M-01',
      icon: 'person_play',
      iconColor: 'text-turquoise-dark',
      title: 'Prueba de usabilidad moderada',
      summary:
        'El participante realiza tareas reales mientras el evaluador observa y registra dificultades sin intervenir en la ruta.',
      detail:
        'Se aplica un guion por perfil midiendo tiempo, tasa de éxito y puntos de duda en cada módulo.',
      spanTwo: false,
    },
    {
      code: 'M-02',
      icon: 'record_voice_over',
      iconColor: 'text-tech-blue',
      title: 'Observación y pensamiento en voz alta',
      summary:
        'El participante verbaliza qué espera encontrar y por qué selecciona cada opción durante el recorrido.',
      detail:
        'Permite detectar ambigüedades en etiquetas de alertas, estados de nodos o transiciones entre CRM y ERP.',
      spanTwo: false,
    },
    {
      code: 'M-03',
      icon: 'fact_check',
      iconColor: 'text-navy-deep',
      title: 'Inspección heurística',
      summary:
        'Se revisan consistencia, prevención de errores, visibilidad del estado, control del usuario y claridad del lenguaje.',
      detail:
        'Evaluación experta previa o paralela para detectar inconsistencias terminológicas entre Web, CRM y ERP.',
      spanTwo: false,
    },
    {
      code: 'M-04',
      icon: 'quiz',
      iconColor: 'text-positive',
      title: 'Cuestionario posterior',
      summary:
        'Permite valorar facilidad, confianza, claridad visual y satisfacción general en escala de 1 a 5.',
      detail:
        'Complementa la observación objetiva con percepción subjetiva de seguridad y claridad de los datos.',
      spanTwo: false,
    },
    {
      code: 'M-05',
      icon: 'devices_other',
      iconColor: 'text-turquoise-dark',
      title: 'Pruebas funcionales y responsivas',
      summary:
        'Se verifican formularios, filtros, navegación, modales, notificaciones, exportaciones y adaptación visual a distintos dispositivos.',
      detail:
        'Asegura que los controles críticos en Web responsiva, CRM y ERP no se desborden ni bloqueen en pantallas pequeñas.',
      spanTwo: true,
    },
  ];

  const toggleMethod = (code: string) => {
    setExpandedCodes((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Paso 4 de 7 · Seleccionar Métodos
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Métodos de Evaluación
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted">
            Combinación de técnicas empíricas, de inspección y pruebas técnicas. Haz clic en cualquier tarjeta para expandir detalles operativos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {methods.map((method) => {
            const isExpanded = Boolean(expandedCodes[method.code]);
            return (
              <article
                key={method.code}
                className={`bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm ${
                  method.spanTwo ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <MaterialIcon
                    name={method.icon}
                    className={`${method.iconColor} text-headline-md`}
                  />
                  <span className="font-mono text-mono-sm text-light-on-surface-muted">
                    {method.code}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                  {method.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface">{method.summary}</p>
                <button
                  type="button"
                  onClick={() => toggleMethod(method.code)}
                  aria-expanded={isExpanded}
                  className="mt-auto pt-gutter-sm inline-flex items-center gap-gutter-xs text-tech-blue font-label text-label-sm hover:underline self-start cursor-pointer"
                >
                  <span>Ver enfoque de aplicación</span>
                  <MaterialIcon
                    name="expand_more"
                    className={`text-title-md transition-transform duration-state-change ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isExpanded && (
                  <div className="pt-gutter-xs border-t border-light-outline-subtle font-body text-body-md text-light-on-surface-muted">
                    {method.detail}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
