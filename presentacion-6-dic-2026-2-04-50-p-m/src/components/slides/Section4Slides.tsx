export function Slide10Step6Analysis() {
  const indicators = [
    { icon: 'timer', color: 'text-tech', label: 'Tiempo' },
    { icon: 'check_circle', color: 'text-success', label: 'Tasa de éxito' },
    { icon: 'error', color: 'text-warning', label: 'Errores' },
    { icon: 'bolt', color: 'text-cyan', label: 'Eficiencia' },
    { icon: 'psychology', color: 'text-tech', label: 'Satisfacción' },
  ];

  return (
    <section
      aria-label="Paso 6: Análisis de Resultados"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            09 · Paso 6
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            ¿Cómo sabremos si funciona correctamente?
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-surface-alt border border-line text-navy text-xs font-mono whitespace-nowrap">
          DASHBOARD DE INDICADORES
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-auto py-3 lg:py-0">
        {/* Left: 5 UX Indicators + Formulas */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            {indicators.map((ind) => (
              <div
                key={ind.label}
                className="bg-surface-alt rounded-lg p-2 border border-line"
              >
                <span className={`material-symbols-outlined ${ind.color} text-[18px]`}>
                  {ind.icon}
                </span>
                <p className="text-[11px] font-semibold text-navy mt-0.5">{ind.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-navy rounded-xl p-4 text-surface flex flex-col gap-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-cyan">
              Fórmulas de cálculo
            </p>
            <div className="bg-navy-soft rounded-lg px-3 py-2 font-mono text-[11px] text-surface">
              <span className="text-success font-semibold">Tasa de éxito</span> = (Tareas
              completadas correctamente / Tareas intentadas) × 100
            </div>
            <div className="bg-navy-soft rounded-lg px-3 py-2 font-mono text-[11px] text-surface">
              <span className="text-cyan font-semibold">Tiempo de ejecución</span> = Tiempo
              transcurrido para completar una tarea
            </div>
            <div className="bg-navy-soft rounded-lg px-3 py-2 font-mono text-[11px] text-surface">
              <span className="text-warning font-semibold">Tasa de errores</span> = (Errores
              observados / Tareas intentadas) × 100
            </div>
          </div>
        </div>

        {/* Right: Technical Analysis + Priority Levels */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-surface-alt rounded-xl border border-line p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-tech font-semibold mb-2">
              Análisis técnico LoRa
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-navy">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Alcance LoRa
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Latencia de envío
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Pérdida de paquetes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                Calidad de señal
              </span>
              <span className="col-span-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                Autonomía energética (batería/solar)
              </span>
            </div>
          </div>

          <div className="bg-surface-alt rounded-xl border border-line p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted font-semibold mb-2">
              Priorización de problemas
            </p>
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between bg-surface px-2.5 py-1.5 rounded border border-warning">
                <span className="font-semibold text-navy">Prioridad Alta</span>
                <span className="text-[11px] text-warning font-mono">
                  Bloqueo / Alerta crítica
                </span>
              </div>
              <div className="flex items-center justify-between bg-surface px-2.5 py-1.5 rounded border border-tech/40">
                <span className="font-semibold text-navy">Prioridad Media</span>
                <span className="text-[11px] text-tech font-mono">Fricción operativa</span>
              </div>
              <div className="flex items-center justify-between bg-surface px-2.5 py-1.5 rounded border border-line">
                <span className="font-semibold text-navy">Prioridad Baja</span>
                <span className="text-[11px] text-ink-muted font-mono">
                  Ajuste menor / visual
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASO 6 · 10 / 13</span>
      </div>
    </section>
  );
}

export function Slide11Step7Acceptance() {
  const criteria = [
    {
      icon: 'verified',
      color: 'text-success',
      text: (
        <>
          <strong>≥ 90%</strong> de tareas completadas correctamente.
        </>
      ),
    },
    {
      icon: 'gpp_good',
      color: 'text-success',
      text: (
        <>
          <strong>Cero errores críticos</strong> en alertas simuladas.
        </>
      ),
    },
    {
      icon: 'visibility',
      color: 'text-tech',
      text: 'Interfaces comprensibles y estados identificables.',
    },
    {
      icon: 'admin_panel_settings',
      color: 'text-tech',
      text: 'Accesos controlados según el rol del usuario.',
    },
    {
      icon: 'history',
      color: 'text-cyan',
      text: 'Registro y trazabilidad completa de operaciones.',
    },
    {
      icon: 'cell_tower',
      color: 'text-cyan',
      text: 'Rendimiento LoRa medido y contrastado con requisitos.',
    },
  ];

  return (
    <section
      aria-label="Paso 7: Aceptación y Mejora Continua"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            10 · Paso 7
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Validar, corregir y volver a evaluar
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-success-light text-success text-xs font-semibold whitespace-nowrap">
          Ciclo Iterativo
        </span>
      </div>

      <div className="flex flex-col gap-4 my-auto py-3 lg:py-0">
        {/* Continuous Improvement Cycle */}
        <div className="bg-navy rounded-xl p-4 text-surface flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-soft text-xs font-medium">
            <span className="text-cyan font-mono">1</span>Evaluar
          </div>
          <span className="material-symbols-outlined text-cyan text-[18px]">arrow_forward</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-soft text-xs font-medium">
            <span className="text-warning font-mono">2</span>Detectar problemas
          </div>
          <span className="material-symbols-outlined text-cyan text-[18px]">arrow_forward</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-soft text-xs font-medium">
            <span className="text-tech font-mono">3</span>Aplicar mejoras
          </div>
          <span className="material-symbols-outlined text-cyan text-[18px]">arrow_forward</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-soft text-xs font-medium">
            <span className="text-cyan font-mono">4</span>Repetir pruebas
          </div>
          <span className="material-symbols-outlined text-cyan text-[18px]">arrow_forward</span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success text-surface text-xs font-semibold">
            <span className="font-mono">5</span>Validar aceptación
          </div>
        </div>

        {/* 6 Proposed Acceptance Criteria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {criteria.map((item, idx) => (
            <div
              key={idx}
              className="bg-surface-alt rounded-xl p-3.5 border border-line flex items-start gap-2.5"
            >
              <span className={`material-symbols-outlined ${item.color} text-[20px] shrink-0`}>
                {item.icon}
              </span>
              <p className="text-xs text-navy">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Proposed targets disclaimer */}
        <div className="bg-warning-light border border-warning rounded-lg px-4 py-2.5 flex items-center gap-2.5 text-xs text-navy">
          <span className="material-symbols-outlined text-warning text-[18px] shrink-0">flag</span>
          <span>
            <strong>Metas propuestas:</strong> Estos valores y criterios representan objetivos de
            aceptación para el piloto, no resultados experimentales ya obtenidos.
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASO 7 · 11 / 13</span>
      </div>
    </section>
  );
}

export function Slide12Schedule() {
  return (
    <section
      aria-label="Cronograma de Evaluación"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            11 · Planificación Temporal
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Organización del proceso
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-tech-light text-tech text-xs font-mono whitespace-nowrap">
          4 SEMANAS DE EJECUCIÓN
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-auto items-stretch py-3 lg:py-0">
        <div className="bg-navy text-surface rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-cyan uppercase tracking-wider">Semana 1</span>
            <h3 className="font-headline text-lg mt-1">Pasos 1 y 2</h3>
            <p className="text-xs text-surface/80 mt-2 leading-relaxed">
              Definición de alcance, perfiles de usuario, tareas críticas e indicadores.
            </p>
          </div>
          <div className="pt-3 border-t border-navy-soft flex items-center justify-between text-[11px] font-mono text-cyan">
            <span>FASE INICIAL</span>
            <span className="material-symbols-outlined text-[18px]">looks_one</span>
          </div>
        </div>

        <div className="bg-surface-alt rounded-xl border border-tech/40 p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-tech uppercase tracking-wider font-semibold">
              Semana 2
            </span>
            <h3 className="font-headline text-lg text-navy mt-1">Pasos 3 y 4</h3>
            <p className="text-xs text-ink-muted mt-2 leading-relaxed">
              Selección de métodos, diseño de instrumentos, ambiente y participantes.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono text-tech">
            <span>PREPARACIÓN</span>
            <span className="material-symbols-outlined text-[18px]">looks_two</span>
          </div>
        </div>

        <div className="bg-surface-alt rounded-xl border border-cyan p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-tech uppercase tracking-wider font-semibold">
              Semana 3
            </span>
            <h3 className="font-headline text-lg text-navy mt-1">Paso 5</h3>
            <p className="text-xs text-ink-muted mt-2 leading-relaxed">
              Ejecución de pruebas Web, CRM, ERP y simulaciones controladas LoRa.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono text-tech">
            <span>EJECUCIÓN</span>
            <span className="material-symbols-outlined text-[18px]">looks_3</span>
          </div>
        </div>

        <div className="bg-surface-alt rounded-xl border border-success p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-success uppercase tracking-wider font-semibold">
              Semana 4
            </span>
            <h3 className="font-headline text-lg text-navy mt-1">Pasos 6 y 7</h3>
            <p className="text-xs text-ink-muted mt-2 leading-relaxed">
              Análisis de resultados, priorización de hallazgos, correcciones y aceptación inicial.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono text-success">
            <span>VALIDACIÓN</span>
            <span className="material-symbols-outlined text-[18px]">looks_4</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">CRONOGRAMA · 12 / 13</span>
      </div>
    </section>
  );
}

export function Slide13Conclusion() {
  return (
    <section
      aria-label="Conclusión"
      className="slide-enter w-full h-full flex flex-col justify-between bg-navy bg-tech-grid text-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-navy-soft pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-cyan font-semibold">
            12 · Cierre
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-surface mt-0.5">
            La evaluación como garantía de calidad
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-success/20 border border-success text-success text-xs font-mono whitespace-nowrap">
          ECOSISTEMA CONECTADO
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto py-3 lg:py-0">
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          <div className="bg-navy-soft rounded-xl p-4 border border-line/10 flex items-start gap-3">
            <span className="material-symbols-outlined text-cyan text-[22px] shrink-0">
              verified
            </span>
            <p className="text-sm text-surface/90">
              Un sistema de emergencia debe ser <strong>técnicamente confiable</strong> en campo y
              en comunicaciones.
            </p>
          </div>
          <div className="bg-navy-soft rounded-xl p-4 border border-line/10 flex items-start gap-3">
            <span className="material-symbols-outlined text-tech text-[22px] shrink-0">
              touch_app
            </span>
            <p className="text-sm text-surface/90">
              Sus interfaces deben permitir que las personas actúen de manera{' '}
              <strong>clara y eficiente</strong>.
            </p>
          </div>
          <div className="bg-navy-soft rounded-xl p-4 border border-line/10 flex items-start gap-3">
            <span className="material-symbols-outlined text-success text-[22px] shrink-0">
              autorenew
            </span>
            <p className="text-sm text-surface/90">
              La evaluación debe continuar después de las primeras pruebas mediante{' '}
              <strong>mejoras constantes</strong>.
            </p>
          </div>

          <blockquote className="bg-navy-deep rounded-xl p-4 border-l-4 border-success mt-1">
            <p className="font-headline text-sm lg:text-base text-surface leading-relaxed text-pretty">
              &quot;Evaluar Clic Seguro significa comprobar que la tecnología no solamente transmite
              una alerta, sino que permite a las personas utilizarla de manera efectiva,
              comprensible y segura&quot;.
            </p>
          </blockquote>
        </div>

        {/* Final Connected Ecosystem Illustration */}
        <div className="lg:col-span-5 bg-navy-deep/80 rounded-2xl border border-success/40 p-5 flex flex-col gap-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-success text-center">
            Ecosistema Clic Seguro Operativo
          </p>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between bg-navy-soft rounded-lg p-3 border border-cyan/30">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-warning">emergency</span>
                <span className="text-xs font-medium">Nodos de Campo LoRa</span>
              </div>
              <span className="font-mono text-[10px] text-success">ACTIVO</span>
            </div>
            <div className="flex justify-center">
              <span className="material-symbols-outlined text-cyan text-[18px]">south</span>
            </div>
            <div className="flex items-center justify-between bg-navy-soft rounded-lg p-3 border border-tech/40">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan">router</span>
                <span className="text-xs font-medium">Gateway Receptor</span>
              </div>
              <span className="font-mono text-[10px] text-cyan">ENLACE OK</span>
            </div>
            <div className="flex justify-center">
              <span className="material-symbols-outlined text-cyan text-[18px]">south</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-tech/30 rounded-lg p-2 border border-tech">
                <span className="material-symbols-outlined text-surface text-[18px]">
                  dashboard
                </span>
                <p className="text-[10px] font-mono mt-0.5">WEB</p>
              </div>
              <div className="bg-tech/30 rounded-lg p-2 border border-cyan/50">
                <span className="material-symbols-outlined text-surface text-[18px]">
                  support_agent
                </span>
                <p className="text-[10px] font-mono mt-0.5">CRM</p>
              </div>
              <div className="bg-success/30 rounded-lg p-2 border border-success">
                <span className="material-symbols-outlined text-surface text-[18px]">
                  inventory_2
                </span>
                <p className="text-[10px] font-mono mt-0.5">ERP</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-navy-soft text-[11px] font-mono text-surface/65">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">CONCLUSIÓN · 13 / 13</span>
      </div>
    </section>
  );
}
