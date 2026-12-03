import { MaterialIcon } from '../MaterialIcon';

export function PreparacionSection() {
  const environmentItems = [
    { icon: 'laptop_mac', text: 'Computadora con navegador actualizado.' },
    { icon: 'smartphone', text: 'Teléfono móvil físico.' },
    { icon: 'tablet_mac', text: 'Tableta o emuladores de diferentes tamaños.' },
    { icon: 'terminal', text: 'Los tres proyectos instalados y ejecutándose localmente.' },
    {
      icon: 'restore',
      text: 'Datos ficticios y conjuntos de datos iniciales restaurados antes de cada sesión.',
    },
  ];

  const instrumentItems = [
    { icon: 'description', text: 'Guion de tareas por perfil.' },
    { icon: 'visibility', text: 'Hoja de observación.' },
    { icon: 'timer', text: 'Registro de tiempos.' },
    { icon: 'bug_report', text: 'Lista de errores y dificultades.' },
    { icon: 'rate_review', text: 'Cuestionario de satisfacción.' },
    {
      icon: 'videocam',
      text: 'Capturas de pantalla o grabaciones con consentimiento.',
    },
    {
      icon: 'checklist',
      text: 'Lista de comprobación de responsividad y consistencia.',
    },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Paso 5 de 7 · Preparar Ambiente e Instrumentos
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Ambiente de Evaluación e Instrumentos
          </h1>
        </div>

        {/* Advertencia destacada */}
        <div
          role="alert"
          className="bg-warning-container text-on-warning-container border border-warning rounded-md p-gutter-md flex items-start gap-gutter-md"
        >
          <MaterialIcon name="warning" className="text-warning text-headline-md shrink-0" />
          <div>
            <p className="font-headline text-title-md">Protocolo de seguridad de datos</p>
            <p className="font-body text-body-md">
              “Las pruebas deben realizarse con datos ficticios. No se deben utilizar las interfaces para gestionar emergencias reales ni introducir información personal real.”
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          <article className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-subtle">
              <MaterialIcon name="dns" className="text-tech-blue text-headline-md" />
              <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                Ambiente de evaluación
              </h3>
            </header>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface">
              {environmentItems.map((item) => (
                <li key={item.text} className="flex items-start gap-gutter-sm">
                  <MaterialIcon
                    name={item.icon}
                    className="text-turquoise-dark text-title-md shrink-0 mt-0.5"
                  />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-light-outline-subtle">
              <MaterialIcon name="assignment" className="text-navy-deep text-headline-md" />
              <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                Instrumentos de registro
              </h3>
            </header>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface">
              {instrumentItems.map((item) => (
                <li key={item.text} className="flex items-start gap-gutter-sm">
                  <MaterialIcon
                    name={item.icon}
                    className="text-tech-blue text-title-md shrink-0 mt-0.5"
                  />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

export function EjecucionAnalisisSection() {
  const workflowSteps = [
    { num: '01', text: 'Explicar propósito y condiciones', highlight: false },
    { num: '02', text: 'Entregar tareas al participante', highlight: false },
    { num: '03', text: 'Observar sin revelar la ruta', highlight: false },
    { num: '04', text: 'Registrar tiempos y errores', highlight: false },
    { num: '05', text: 'Aplicar cuestionario posterior', highlight: false },
    { num: '06', text: 'Analizar datos cuantitativos y cualitativos', highlight: false },
    { num: '07', text: 'Clasificar hallazgos por severidad', highlight: true },
  ];

  const severities = [
    {
      level: 'CRÍTICA',
      classes: 'bg-critical-container text-on-critical-container',
      description:
        'Impide completar una tarea esencial o puede provocar una interpretación incorrecta de una alerta.',
    },
    {
      level: 'ALTA',
      classes: 'bg-warning-container text-on-warning-container',
      description:
        'Genera errores importantes, pérdida de contexto o bloqueos frecuentes.',
    },
    {
      level: 'MEDIA',
      classes: 'bg-light-surface-tint text-tech-blue',
      description:
        'Produce confusión o pasos adicionales, pero permite completar la tarea.',
    },
    {
      level: 'BAJA',
      classes: 'bg-light-surface-muted text-light-on-surface',
      description:
        'Detalle visual o de contenido que no impide completar la tarea.',
    },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Paso 6 de 7 · Ejecutar y Analizar
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Flujo de Ejecución y Clasificación de Hallazgos
          </h1>
        </div>

        {/* Flujo de trabajo de 7 etapas */}
        <div className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h3 className="font-headline text-title-lg text-light-on-surface-strong">
            Procedimiento en sesión
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-gutter-sm">
            {workflowSteps.map((step) => (
              <div
                key={step.num}
                className={`rounded p-gutter-sm flex flex-col gap-gutter-xs ${
                  step.highlight
                    ? 'bg-navy-deep text-light-on-primary'
                    : 'bg-light-surface-muted'
                }`}
              >
                <span
                  className={`font-mono text-mono-sm ${
                    step.highlight ? 'text-turquoise-soft' : 'text-turquoise-dark'
                  }`}
                >
                  {step.num}
                </span>
                <p
                  className={`font-body text-body-md font-semibold ${
                    step.highlight ? 'text-light-on-primary' : 'text-light-on-surface-strong'
                  }`}
                >
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Panel de clasificación de severidad */}
          <div className="lg:col-span-7 bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-lg text-light-on-surface-strong">
              Panel de clasificación de problemas
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {severities.map((sev) => (
                <div
                  key={sev.level}
                  className={`p-gutter-md rounded flex flex-col gap-gutter-xs ${sev.classes}`}
                >
                  <span className="font-mono text-mono-sm font-bold">{sev.level}</span>
                  <p className="font-body text-body-md">{sev.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Ejemplo visual de registro de incidencia (Ficticio) */}
          <div className="lg:col-span-5 bg-light-surface border border-warning rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-headline text-title-md text-light-on-surface-strong">
                Formato de registro
              </h3>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap shrink-0">
                Ejemplo ficticio
              </span>
            </div>
            <div className="bg-light-surface-muted rounded p-gutter-md flex flex-col gap-gutter-xs font-body text-body-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-on-surface-muted">
                  ID: HALL-04 (Simulado)
                </span>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-critical-container text-on-critical-container font-label text-label-sm">
                  CRÍTICA
                </span>
              </div>
              <p className="font-semibold text-light-on-surface-strong">
                Módulo: Web Responsiva · Mapa de cobertura
              </p>
              <p className="text-light-on-surface">
                El participante confundió una señal de prueba con una alerta real por falta de etiqueta visible.
              </p>
              <p className="text-light-on-surface-muted text-label-sm pt-gutter-xs border-t border-light-outline-subtle">
                Acción sugerida: Añadir insignia persistente &quot;TELEMETRÍA DE PRUEBA&quot;.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MejorasRepeticionSection() {
  const cycleSteps = [
    { num: '01', label: 'EVALUAR', highlight: false, activeBorder: true },
    { num: '02', label: 'IDENTIFICAR PROBLEMAS', highlight: false, activeBorder: false },
    { num: '03', label: 'PROPONER MEJORAS', highlight: false, activeBorder: false },
    { num: '04', label: 'IMPLEMENTAR CAMBIOS', highlight: false, activeBorder: false },
    { num: '05', label: 'VOLVER A EVALUAR', highlight: true, activeBorder: false },
  ];

  const activities = [
    {
      icon: 'low_priority',
      text: 'Priorizar problemas según severidad, frecuencia y repercusión.',
    },
    { icon: 'short_text', text: 'Simplificar nombres y opciones de navegación.' },
    { icon: 'notifications_active', text: 'Mejorar la visibilidad de alertas críticas.' },
    { icon: 'sync', text: 'Unificar estados y etiquetas entre Web y CRM.' },
    { icon: 'filter_alt', text: 'Mejorar filtros y formularios de captura.' },
    { icon: 'science', text: 'Aclarar cuándo un dato o telemetría es simulado.' },
    { icon: 'phonelink', text: 'Reforzar la adaptación móvil en pantallas operativas.' },
    {
      icon: 'link',
      text: 'Documentar la relación entre incidencias CRM y recursos ERP.',
    },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Paso 7 de 7 · Proponer Mejoras y Repetir
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Ciclo de Mejora Continua
          </h1>
          <p className="font-body text-body-lg text-light-on-surface max-w-prose">
            La evaluación es un proceso iterativo y continuo, no una actividad que termina después de la primera prueba piloto.
          </p>
        </div>

        {/* Diagrama de ciclo continuo */}
        <div className="bg-navy-deep text-light-on-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <MaterialIcon name="autorenew" className="text-turquoise-soft text-headline-md" />
            <h3 className="font-headline text-title-lg text-light-on-primary">
              Ciclo iterativo de evaluación
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
            {cycleSteps.map((step) => (
              <div
                key={step.num}
                className={`rounded p-gutter-md text-center ${
                  step.highlight
                    ? 'bg-turquoise text-navy-deep'
                    : `bg-tech-blue/60 border ${
                        step.activeBorder ? 'border-turquoise/40' : 'border-light-on-primary/20'
                      }`
                }`}
              >
                <span
                  className={`font-mono text-mono-sm ${
                    step.highlight ? 'font-bold text-navy-deep' : 'text-turquoise-soft'
                  }`}
                >
                  {step.num}
                </span>
                <p
                  className={`font-headline text-title-md ${
                    step.highlight ? 'font-bold text-navy-deep' : 'text-light-on-primary'
                  }`}
                >
                  {step.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 8 Actividades de mejora */}
        <div className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm">
          <h3 className="font-headline text-title-lg text-light-on-surface-strong mb-gutter-md">
            Actividades clave de mejora
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm font-body text-body-md text-light-on-surface">
            {activities.map((activity) => (
              <div
                key={activity.text}
                className="flex items-center gap-gutter-sm p-gutter-sm rounded bg-light-surface-muted"
              >
                <MaterialIcon
                  name={activity.icon}
                  className="text-turquoise-dark text-title-md shrink-0"
                />
                <span>{activity.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
