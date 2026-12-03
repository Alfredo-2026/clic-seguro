import { MaterialIcon } from '../MaterialIcon';

interface PortadaSectionProps {
  onGoToSection: (index: number) => void;
}

export function PortadaSection({ onGoToSection }: PortadaSectionProps) {
  return (
    <section className="section-animate">
      <div className="bg-navy-deep text-light-on-primary rounded-lg p-gutter-lg lg:p-section border border-tech-blue shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-tech-blue/60 border border-turquoise/40">
              <MaterialIcon name="sensors" className="text-turquoise-soft text-title-md" />
              <span className="font-label text-label-sm text-turquoise-soft">
                CLIC SEGURO · PRESENTACIÓN METODOLÓGICA
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance">
                Plan de Evaluación en 7 Pasos
              </h1>
              <p className="font-headline text-headline-md text-turquoise-soft text-balance">
                Evaluación integral de las interfaces Web, CRM y ERP
              </p>
            </div>

            <p className="font-body text-body-lg text-light-on-primary/85 max-w-prose text-pretty">
              Metodología de evaluación, usabilidad e integración de un sistema digital de supervisión y gestión.
            </p>

            <div className="border-l-2 border-turquoise pl-gutter-md py-gutter-xs">
              <p className="font-headline text-title-lg text-light-on-primary">
                “Un sistema, tres interfaces, una evaluación integral”
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={() => onGoToSection(1)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-turquoise text-navy-deep hover:bg-turquoise-soft transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary cursor-pointer"
              >
                <span className="font-label text-label-lg">Iniciar presentación</span>
                <MaterialIcon name="arrow_forward" className="text-title-lg" />
              </button>
              <button
                type="button"
                onClick={() => onGoToSection(3)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded border border-light-on-primary/30 text-light-on-primary hover:bg-tech-blue/50 transition-colors duration-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Ir a los 7 pasos</span>
              </button>
            </div>
          </div>

          {/* Visual Representation of 3 Connected Modules */}
          <div className="lg:col-span-5">
            <div className="bg-tech-blue/30 border border-light-on-primary/15 rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <p className="font-label text-label-sm text-turquoise-soft uppercase tracking-wider">
                Arquitectura del Sistema Conceptual
              </p>

              <div className="flex flex-col gap-gutter-sm">
                <div className="bg-navy-deep border border-turquoise rounded p-gutter-md flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <MaterialIcon name="monitoring" className="text-turquoise text-headline-md" />
                    <div>
                      <p className="font-headline text-title-md text-light-on-primary">
                        Web Responsiva
                      </p>
                      <p className="font-body text-body-md text-light-surface-muted">
                        Supervisión operativa y alertas
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-turquoise-soft">01</span>
                </div>

                <div className="flex justify-center">
                  <MaterialIcon name="sync_alt" className="text-turquoise text-title-lg" />
                </div>

                <div className="bg-navy-deep border border-tech-blue rounded p-gutter-md flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <MaterialIcon name="support_agent" className="text-turquoise-soft text-headline-md" />
                    <div>
                      <p className="font-headline text-title-md text-light-on-primary">CRM</p>
                      <p className="font-body text-body-md text-light-surface-muted">
                        Relación y atención al cliente
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-turquoise-soft">02</span>
                </div>

                <div className="flex justify-center">
                  <MaterialIcon name="sync_alt" className="text-turquoise text-title-lg" />
                </div>

                <div className="bg-navy-deep border border-tech-blue rounded p-gutter-md flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <MaterialIcon name="inventory_2" className="text-turquoise-soft text-headline-md" />
                    <div>
                      <p className="font-headline text-title-md text-light-on-primary">ERP</p>
                      <p className="font-body text-body-md text-light-surface-muted">
                        Recursos, compras y mantenimiento
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-sm text-turquoise-soft">03</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContextualizacionSection() {
  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Sección 02 · Contexto y Arquitectura Física
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Contextualización del Proyecto
          </h1>
          <p className="font-body text-body-lg text-light-on-surface max-w-prose">
            Clic Seguro es un sistema de emergencia diseñado para zonas rurales, naturales y de difícil acceso donde no existe cobertura de telefonía móvil.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <MaterialIcon name="signal_cellular_off" className="text-title-lg" />
              </div>
              <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                Problema a resolver
              </h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface">
              En rutas de montaña, reservas naturales y comunidades aisladas, la ausencia de red celular impide solicitar auxilio oportuno ante accidentes o extravíos.
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded bg-light-surface-tint text-tech-blue flex items-center justify-center shrink-0">
                <MaterialIcon name="cell_tower" className="text-title-lg" />
              </div>
              <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                Funcionamiento LoRa
              </h3>
            </div>
            <p className="font-body text-body-md text-light-on-surface">
              Botones de pánico interconectados mediante tecnología <strong>LoRa</strong> y microcontroladores <strong>ESP32</strong> retransmiten señales de emergencia salto a salto hasta el centro de control.
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded bg-turquoise-tint text-turquoise-dark flex items-center justify-center shrink-0">
                <MaterialIcon name="groups" className="text-title-lg" />
              </div>
              <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                Usuarios potenciales
              </h3>
            </div>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
              <li className="flex items-center gap-gutter-xs">
                <MaterialIcon name="hiking" className="text-turquoise text-title-md" />
                <span>Excursionistas</span>
              </li>
              <li className="flex items-center gap-gutter-xs">
                <MaterialIcon name="agriculture" className="text-turquoise text-title-md" />
                <span>Trabajadores del campo</span>
              </li>
              <li className="flex items-center gap-gutter-xs">
                <MaterialIcon name="health_and_safety" className="text-turquoise text-title-md" />
                <span>Brigadistas de rescate</span>
              </li>
              <li className="flex items-center gap-gutter-xs">
                <MaterialIcon name="home_pin" className="text-turquoise text-title-md" />
                <span>Habitantes de comunidades rurales</span>
              </li>
            </ul>
          </article>
        </div>

        {/* Flujo de comunicación simplificado */}
        <div className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between flex-wrap gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-light-on-surface-strong">
              Flujo de comunicación: Nodos físicos a gestión digital
            </h3>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-tint text-tech-blue">
              Red LoRa + Plataformas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-center">
            <div className="bg-light-surface-muted border border-light-outline-subtle rounded p-gutter-md flex flex-col gap-gutter-xs h-full">
              <div className="flex items-center justify-between">
                <MaterialIcon name="emergency_share" className="text-warning text-headline-md" />
                <span className="font-mono text-mono-sm text-light-on-surface-muted">ESP32</span>
              </div>
              <p className="font-headline text-title-md text-light-on-surface-strong">
                1. Botón de pánico
              </p>
              <p className="font-body text-body-md text-light-on-surface-muted">
                Emite alerta sin red celular.
              </p>
            </div>

            <div className="bg-light-surface-muted border border-light-outline-subtle rounded p-gutter-md flex flex-col gap-gutter-xs h-full">
              <div className="flex items-center justify-between">
                <MaterialIcon name="hub" className="text-turquoise-dark text-headline-md" />
                <span className="font-mono text-mono-sm text-light-on-surface-muted">LoRa Mesh</span>
              </div>
              <p className="font-headline text-title-md text-light-on-surface-strong">
                2. Nodos repetidores
              </p>
              <p className="font-body text-body-md text-light-on-surface-muted">
                Transmiten señal entre nodos.
              </p>
            </div>

            <div className="bg-light-surface-muted border border-light-outline-subtle rounded p-gutter-md flex flex-col gap-gutter-xs h-full">
              <div className="flex items-center justify-between">
                <MaterialIcon name="router" className="text-tech-blue text-headline-md" />
                <span className="font-mono text-mono-sm text-light-on-surface-muted">Gateway</span>
              </div>
              <p className="font-headline text-title-md text-light-on-surface-strong">
                3. Centro de control
              </p>
              <p className="font-body text-body-md text-light-on-surface-muted">
                Recibe y valida la telemetría.
              </p>
            </div>

            <div className="bg-navy-deep text-light-on-primary rounded p-gutter-md flex flex-col gap-gutter-xs h-full">
              <div className="flex items-center justify-between">
                <MaterialIcon name="devices" className="text-turquoise-soft text-headline-md" />
                <span className="font-mono text-mono-sm text-turquoise-soft">WEB·CRM·ERP</span>
              </div>
              <p className="font-headline text-title-md text-light-on-primary">
                4. Interfaces digitales
              </p>
              <p className="font-body text-body-md text-light-on-primary/80">
                Supervisión, atención y recursos.
              </p>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface bg-turquoise-tint border border-turquoise/30 rounded p-gutter-md">
            Las interfaces digitales complementan la solución física mediante herramientas de{' '}
            <strong>supervisión operativa</strong>, <strong>atención al cliente</strong> y{' '}
            <strong>administración empresarial</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function TresInterfacesSection() {
  const interfaces = [
    {
      code: 'INTERFAZ A',
      title: 'Web responsiva',
      subtitle: 'Supervisión operativa',
      icon: 'monitoring',
      codeColor: 'text-turquoise-dark',
      iconColor: 'text-turquoise',
      items: [
        'Dashboard y estadísticas',
        'Monitoreo de nodos',
        'Mapa de cobertura',
        'Gestión de alertas',
        'Gestión de emergencias',
        'Historial de eventos',
        'Administración de operadores',
      ],
    },
    {
      code: 'INTERFAZ B',
      title: 'CRM',
      subtitle: 'Gestión de relaciones con clientes',
      icon: 'support_agent',
      codeColor: 'text-tech-blue',
      iconColor: 'text-tech-blue',
      items: [
        'Clientes y organizaciones',
        'Contactos y usuarios',
        'Seguimiento de incidencias',
        'Solicitudes y atención',
        'Historial de comunicaciones',
        'Satisfacción del cliente',
        'Soporte postimplementación',
      ],
    },
    {
      code: 'INTERFAZ C',
      title: 'ERP',
      subtitle: 'Administración empresarial',
      icon: 'inventory_2',
      codeColor: 'text-navy-deep',
      iconColor: 'text-navy-deep',
      items: [
        'Ventas y servicios',
        'Compras y adquisiciones',
        'Inventario y almacenes',
        'Gestión de proveedores',
        'Costos y presupuestos',
        'Instalaciones y proyectos',
        'Mantenimiento y trazabilidad',
      ],
    },
  ];

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Sección 03 · Ecosistema Digital
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Las Tres Interfaces del Sistema
          </h1>
          <p className="font-body text-body-lg text-light-on-surface max-w-prose">
            Cada interfaz responde a un dominio operativo distinto, pero todas se evalúan como componentes interconectados de un solo sistema conceptual.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {interfaces.map((iface) => (
            <article
              key={iface.code}
              className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md h-full"
            >
              <header className="flex items-start justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-subtle">
                <div>
                  <span className={`font-label text-label-sm ${iface.codeColor}`}>{iface.code}</span>
                  <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                    {iface.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-muted">
                    {iface.subtitle}
                  </p>
                </div>
                <MaterialIcon name={iface.icon} className={`${iface.iconColor} text-headline-lg`} />
              </header>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
                {iface.items.map((item) => (
                  <li key={item} className="flex items-center gap-gutter-sm">
                    <MaterialIcon name="check_small" className="text-tech-blue text-title-md" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Diagrama de complementariedad */}
        <div className="bg-navy-deep text-light-on-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-light-on-primary">
              Complementariedad: Un solo sistema conceptual
            </h3>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-turquoise text-navy-deep">
              Continuidad de procesos
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-gutter-sm items-center">
            <div className="bg-tech-blue/50 border border-turquoise/40 rounded p-gutter-md text-center">
              <p className="font-headline text-title-md text-turquoise-soft">WEB</p>
              <p className="font-body text-body-md text-light-on-primary/85">
                Supervisión y operación
              </p>
            </div>
            <div className="flex justify-center">
              <MaterialIcon
                name="arrow_forward"
                className="text-turquoise text-headline-md hidden md:inline-block"
              />
              <MaterialIcon
                name="arrow_downward"
                className="text-turquoise text-headline-md md:hidden"
              />
            </div>
            <div className="bg-tech-blue/50 border border-light-on-primary/20 rounded p-gutter-md text-center">
              <p className="font-headline text-title-md text-turquoise-soft">CRM</p>
              <p className="font-body text-body-md text-light-on-primary/85">
                Relación y atención al cliente
              </p>
            </div>
            <div className="flex justify-center">
              <MaterialIcon
                name="arrow_forward"
                className="text-turquoise text-headline-md hidden md:inline-block"
              />
              <MaterialIcon
                name="arrow_downward"
                className="text-turquoise text-headline-md md:hidden"
              />
            </div>
            <div className="bg-tech-blue/50 border border-light-on-primary/20 rounded p-gutter-md text-center">
              <p className="font-headline text-title-md text-turquoise-soft">ERP</p>
              <p className="font-body text-body-md text-light-on-primary/85">
                Recursos y administración
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
