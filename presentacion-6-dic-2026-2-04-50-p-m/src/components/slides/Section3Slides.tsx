export function Slide7Step3Methods() {
  const methods = [
    {
      icon: 'fact_check',
      iconClass: 'bg-navy text-cyan',
      title: 'Inspección por expertos',
      desc: 'Revisión de consistencia, navegación, visibilidad del estado y prevención de errores.',
    },
    {
      icon: 'group',
      iconClass: 'bg-tech text-surface',
      title: 'Pruebas con usuarios',
      desc: 'Observar a los participantes mientras realizan tareas reales en el sistema.',
    },
    {
      icon: 'forum',
      iconClass: 'bg-cyan text-navy',
      title: 'Indagación',
      desc: 'Entrevistas, encuestas y comentarios sobre percepción y confianza.',
    },
    {
      icon: 'schema',
      iconClass: 'bg-success text-surface',
      title: 'Evaluación analítica',
      desc: 'Analizar previamente los pasos necesarios para completar cada tarea.',
    },
  ];

  const instruments = [
    { icon: 'description', color: 'text-cyan', label: 'Guion de tareas' },
    { icon: 'checklist', color: 'text-cyan', label: 'Lista de cotejo' },
    { icon: 'poll', color: 'text-cyan', label: 'Encuesta de satisfacción' },
    { icon: 'timer', color: 'text-warning', label: 'Hoja de tiempos y errores' },
    { icon: 'edit_note', color: 'text-warning', label: 'Bitácora de observación' },
    { icon: 'memory', color: 'text-success', label: 'Ficha técnica LoRa' },
  ];

  return (
    <section
      aria-label="Paso 3: Métodos e Instrumentos"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            06 · Paso 3
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            ¿Cómo obtendremos la información?
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-tech-light text-tech text-xs font-medium whitespace-nowrap">
          4 Métodos · 6 Instrumentos
        </span>
      </div>

      <div className="flex flex-col gap-5 my-auto py-3 lg:py-0">
        {/* 4 Methods */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {methods.map((method) => (
            <div
              key={method.title}
              className="bg-surface-alt rounded-xl border border-line p-4 flex flex-col gap-2"
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${method.iconClass}`}
              >
                <span className="material-symbols-outlined text-[20px]">{method.icon}</span>
              </div>
              <h3 className="font-headline text-sm text-navy">{method.title}</h3>
              <p className="text-xs text-ink-muted">{method.desc}</p>
            </div>
          ))}
        </div>

        {/* 6 Instruments */}
        <div className="bg-navy rounded-xl p-4 text-surface">
          <p className="font-mono text-[11px] uppercase tracking-wider text-cyan mb-3">
            Instrumentos de recolección de evidencia
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {instruments.map((inst) => (
              <div
                key={inst.label}
                className="bg-navy-soft rounded-lg px-3 py-2 flex items-center gap-2 border border-line/10"
              >
                <span className={`material-symbols-outlined ${inst.color} text-[17px]`}>
                  {inst.icon}
                </span>
                <span>{inst.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASO 3 · 07 / 13</span>
      </div>
    </section>
  );
}

export function Slide8Step4Prep() {
  const prepItems = [
    {
      icon: 'groups',
      iconColor: 'text-tech',
      title: 'Grupo piloto',
      desc: 'Participación inicial de 3 a 5 voluntarios representativos.',
    },
    {
      icon: 'manage_accounts',
      iconColor: 'text-tech',
      title: 'Datos de demostración',
      desc: 'Cuentas de prueba aisladas por rol y escenarios simulados.',
    },
    {
      icon: 'devices',
      iconColor: 'text-cyan',
      title: 'Equipos de prueba',
      desc: 'Navegadores actualizados y dispositivos de escritorio/móvil.',
    },
    {
      icon: 'router',
      iconColor: 'text-cyan',
      title: 'Nodos LoRa y receptor',
      desc: 'Integración física si los dispositivos están disponibles.',
    },
    {
      icon: 'thermostat',
      iconColor: 'text-success',
      title: 'Condiciones ambientales',
      desc: 'Registro de conectividad, distancia e interferencias.',
    },
    {
      icon: 'verified_user',
      iconColor: 'text-success',
      title: 'Consentimiento informado',
      desc: 'Autorización ética y protección de datos personales.',
    },
  ];

  return (
    <section
      aria-label="Paso 4: Preparación de las Pruebas"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            07 · Paso 4
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Preparar el entorno de evaluación
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-warning-light text-warning text-xs font-semibold whitespace-nowrap">
          Simulacro Controlado
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto py-3 lg:py-0">
        {/* Test Lab Illustration */}
        <div className="lg:col-span-5 bg-surface-alt rounded-xl border border-line p-5 flex flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-tech font-semibold">
            Laboratorio de pruebas
          </p>
          <svg
            viewBox="0 0 300 190"
            className="w-full h-auto"
            role="img"
            aria-label="Laboratorio de pruebas Clic Seguro"
          >
            {/* Desk */}
            <rect x="20" y="135" width="260" height="10" rx="4" fill="#10243A" />
            {/* Monitor */}
            <rect
              x="75"
              y="45"
              width="110"
              height="72"
              rx="6"
              fill="#10243A"
              stroke="#1769AA"
              strokeWidth="2"
            />
            <rect x="83" y="53" width="94" height="54" rx="3" fill="#F2F5F8" />
            <rect x="90" y="60" width="42" height="18" rx="2" fill="#1769AA" fillOpacity="0.25" />
            <rect x="138" y="60" width="32" height="18" rx="2" fill="#20A477" fillOpacity="0.3" />
            <rect x="90" y="84" width="80" height="16" rx="2" fill="#22B8CF" fillOpacity="0.25" />
            <rect x="122" y="117" width="16" height="18" fill="#10243A" />
            {/* Participant */}
            <circle cx="44" cy="78" r="14" fill="#1769AA" />
            <path d="M24 132 C24 108 64 108 64 132" fill="#10243A" />
            {/* Clic Seguro Device & Gateway */}
            <rect
              x="208"
              y="90"
              width="54"
              height="44"
              rx="8"
              fill="#FFFFFF"
              stroke="#22B8CF"
              strokeWidth="2"
            />
            <circle cx="235" cy="110" r="10" fill="#F2A541" />
            <path
              d="M235 82 L235 66"
              stroke="#1769AA"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="235" cy="64" r="3" fill="#22B8CF" />
            <text
              x="235"
              y="162"
              textAnchor="middle"
              fill="#10243A"
              fontSize="9"
              fontFamily="Source Code Pro"
            >
              NODO + GATEWAY
            </text>
          </svg>
          <div className="bg-warning-light border border-warning rounded-lg p-3 flex items-start gap-2.5">
            <span className="material-symbols-outlined text-warning text-[20px] shrink-0">
              warning
            </span>
            <p className="text-xs text-navy font-medium">
              Las pruebas de alertas se realizarán mediante{' '}
              <strong>simulacros controlados</strong> y nunca mediante emergencias reales.
            </p>
          </div>
        </div>

        {/* 6 Preparation Items */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {prepItems.map((item) => (
            <div
              key={item.title}
              className="bg-surface-alt rounded-xl p-3.5 border border-line flex items-start gap-3"
            >
              <span className={`material-symbols-outlined ${item.iconColor} text-[22px] shrink-0`}>
                {item.icon}
              </span>
              <div>
                <h3 className="font-headline text-sm text-navy">{item.title}</h3>
                <p className="text-xs text-ink-muted mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASO 4 · 08 / 13</span>
      </div>
    </section>
  );
}

export function Slide9Step5Execution() {
  return (
    <section
      aria-label="Paso 5: Ejecución de las Pruebas"
      className="slide-enter w-full h-full flex flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-tech font-semibold">
            08 · Paso 5
          </span>
          <h2 className="font-headline text-2xl lg:text-3xl text-navy mt-0.5">
            Poner a prueba Clic Seguro
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-tech-light text-tech text-xs font-medium whitespace-nowrap">
          Software vs. Hardware
        </span>
      </div>

      <div className="flex flex-col gap-4 my-auto py-3 lg:py-0">
        {/* 3 Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-surface-alt rounded-xl border border-line p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="material-symbols-outlined text-tech">web</span>
              <h3 className="font-headline text-base text-navy">Pruebas Web</h3>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li>• Localizar nodos en la red.</li>
              <li>• Interpretar alertas activas.</li>
              <li>• Consultar mapas de cobertura.</li>
              <li>• Revisar historiales y reportes.</li>
            </ul>
          </div>

          <div className="bg-surface-alt rounded-xl border border-line p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="material-symbols-outlined text-cyan">business_center</span>
              <h3 className="font-headline text-base text-navy">Pruebas CRM y ERP</h3>
            </div>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li>• Registrar incidencias de soporte.</li>
              <li>• Asignar responsables técnicos.</li>
              <li>• Consultar organizaciones y clientes.</li>
              <li>• Gestionar inventarios y servicios.</li>
            </ul>
          </div>

          <div className="bg-navy text-surface rounded-xl p-4 border border-tech">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="material-symbols-outlined text-cyan">sensors</span>
              <h3 className="font-headline text-base">Pruebas de hardware y LoRa</h3>
            </div>
            <ul className="space-y-1.5 text-xs text-surface/85">
              <li>• Activación física del botón.</li>
              <li>• Recepción y retransmisión entre nodos.</li>
              <li>• Confirmaciones visuales y sonoras.</li>
              <li>• Medición de latencia y energía.</li>
            </ul>
          </div>
        </div>

        {/* End-to-end flow */}
        <div className="bg-surface-alt rounded-xl border border-line p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-2">
            Flujo operativo bajo evaluación
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-navy">
            <span className="px-2.5 py-1.5 rounded-lg bg-surface border border-line">Usuario</span>
            <span className="material-symbols-outlined text-tech text-[16px]">arrow_forward</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-warning-light border border-warning text-navy">
              Botón de emergencia
            </span>
            <span className="material-symbols-outlined text-tech text-[16px]">arrow_forward</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-surface border border-line">Nodo LoRa</span>
            <span className="material-symbols-outlined text-tech text-[16px]">arrow_forward</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-surface border border-line">
              Nodos repetidores
            </span>
            <span className="material-symbols-outlined text-tech text-[16px]">arrow_forward</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-surface border border-line">Gateway</span>
            <span className="material-symbols-outlined text-tech text-[16px]">arrow_forward</span>
            <span className="px-2.5 py-1.5 rounded-lg bg-navy text-cyan">Centro de control</span>
          </div>
        </div>

        {/* Hardware prerequisite note */}
        <div className="bg-warning-light border border-warning rounded-lg px-4 py-2.5 flex items-center gap-2.5 text-xs text-navy">
          <span className="material-symbols-outlined text-warning text-[18px] shrink-0">info</span>
          <span>
            <strong>Diferenciación clave:</strong> Las pruebas de interfaz pueden ejecutarse en
            entorno web, mientras que las pruebas físicas de hardware requieren dispositivos LoRa
            reales disponibles y configurados.
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-line text-[11px] font-mono text-ink-muted">
        <span>CLIC SEGURO · PLAN DE EVALUACIÓN DE 7 PASOS</span>
        <span className="tabular-nums">PASO 5 · 09 / 13</span>
      </div>
    </section>
  );
}
