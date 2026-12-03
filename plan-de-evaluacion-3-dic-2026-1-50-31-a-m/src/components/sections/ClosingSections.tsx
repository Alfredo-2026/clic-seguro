import { Fragment } from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface FlowBadge {
  label: string;
  variant: 'web' | 'crm' | 'erp';
  connectorIcon?: 'arrow_forward' | 'sync_alt';
}

export function EscenariosIntegradosSection() {
  const scenarios: {
    title: string;
    flow: FlowBadge[];
    objective: string;
    sequence: string;
    evidence: string;
  }[] = [
    {
      title: 'Escenario 1. Solicitud de instalación',
      flow: [
        { label: 'CRM', variant: 'crm', connectorIcon: 'arrow_forward' },
        { label: 'ERP', variant: 'erp' },
      ],
      objective:
        'Verificar trazabilidad desde la solicitud comercial hasta la asignación de recursos.',
      sequence:
        'Localizar organización y solicitud en CRM → identificar operación y recursos en ERP.',
      evidence:
        'Coincidencia de proyecto, equipo requerido y estado de instalación.',
    },
    {
      title: 'Escenario 2. Falla en un nodo',
      flow: [
        { label: 'WEB', variant: 'web', connectorIcon: 'arrow_forward' },
        { label: 'CRM', variant: 'crm', connectorIcon: 'arrow_forward' },
        { label: 'ERP', variant: 'erp' },
      ],
      objective: 'Comprobar respuesta integral ante una falla técnica en campo.',
      sequence:
        'Detectar nodo y alerta en Web → documentar incidencia en CRM → localizar repuestos o mantenimiento en ERP.',
      evidence:
        'Incidencia vinculada al nodo y orden de mantenimiento localizada.',
    },
    {
      title: 'Escenario 3. Consulta del estado del servicio',
      flow: [
        { label: 'WEB', variant: 'web', connectorIcon: 'arrow_forward' },
        { label: 'CRM', variant: 'crm' },
      ],
      objective:
        'Validar que el coordinador relacione estado técnico con contexto del cliente.',
      sequence:
        'Consultar estado operativo en Web → encontrar organización y contacto en CRM.',
      evidence:
        'Identificación rápida de la comunidad/cliente afectado y su responsable.',
    },
    {
      title: 'Escenario 4. Reposición de componentes',
      flow: [
        { label: 'ERP', variant: 'erp', connectorIcon: 'sync_alt' },
        { label: 'Contexto CRM', variant: 'crm' },
      ],
      objective:
        'Evaluar reposición oportuna de hardware considerando demanda real.',
      sequence:
        'Identificar stock crítico en ERP → consultar proceso de adquisición considerando solicitudes en CRM.',
      evidence:
        'Proveedor y orden de compra alineados con la demanda del servicio.',
    },
    {
      title: 'Escenario 5. Seguimiento posterior a la instalación',
      flow: [
        { label: 'CRM', variant: 'crm', connectorIcon: 'arrow_forward' },
        { label: 'ERP / WEB', variant: 'erp' },
      ],
      objective:
        'Verificar continuidad del soporte postimplementación y estado general.',
      sequence:
        'Consultar historial de soporte en CRM → validar trazabilidad en ERP y operación en Web.',
      evidence:
        'Visión unificada de satisfacción, mantenimiento y operación activa.',
    },
  ];

  const badgeStyle = (variant: FlowBadge['variant']) => {
    switch (variant) {
      case 'web':
        return 'bg-turquoise-tint text-turquoise-dark';
      case 'crm':
        return 'bg-light-surface-tint text-tech-blue';
      case 'erp':
        return 'bg-navy-deep text-light-on-primary';
    }
  };

  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Sección 11 · Evaluación Transversal
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            ¿Cómo evaluamos las tres interfaces como un solo sistema?
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted">
            Cinco escenarios de flujo continuo que validan el paso de información y contexto entre Web, CRM y ERP.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {scenarios.map((scenario) => (
            <article
              key={scenario.title}
              className="bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h3 className="font-headline text-title-lg text-light-on-surface-strong">
                  {scenario.title}
                </h3>
                <div className="flex items-center gap-gutter-xs font-mono text-mono-sm">
                  {scenario.flow.map((step) => (
                    <Fragment key={step.label}>
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded ${badgeStyle(step.variant)}`}
                      >
                        {step.label}
                      </span>
                      {step.connectorIcon && (
                        <MaterialIcon
                          name={step.connectorIcon}
                          className="text-turquoise text-title-md"
                        />
                      )}
                    </Fragment>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md font-body text-body-md">
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-muted uppercase">
                    Objetivo
                  </p>
                  <p className="text-light-on-surface">{scenario.objective}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-muted uppercase">
                    Secuencia del proceso
                  </p>
                  <p className="text-light-on-surface">{scenario.sequence}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-light-on-surface-muted uppercase">
                    Evidencia esperada
                  </p>
                  <p className="text-positive font-semibold">{scenario.evidence}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ConclusionesSectionProps {
  onGoToSection: (index: number) => void;
}

export function ConclusionesSection({ onGoToSection }: ConclusionesSectionProps) {
  return (
    <section className="section-animate">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-turquoise-dark uppercase tracking-wider">
            Sección 12 · Síntesis Ejecutiva
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface-strong">
            Conclusiones
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-7 bg-light-surface border border-light-outline-subtle rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-lg text-light-on-surface-strong">
              Puntos clave del Plan de Evaluación
            </h3>
            <ul className="flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface">
              <li className="flex items-start gap-gutter-sm">
                <MaterialIcon
                  name="check_circle"
                  className="text-turquoise-dark text-title-lg shrink-0"
                />
                <span>
                  Las interfaces <strong>Web, CRM y ERP</strong> representan tres dimensiones complementarias de Clic Seguro.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <MaterialIcon
                  name="check_circle"
                  className="text-turquoise-dark text-title-lg shrink-0"
                />
                <span>
                  La evaluación integral permite comprobar la{' '}
                  <strong>eficacia, eficiencia, consistencia y facilidad de uso</strong> del conjunto.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <MaterialIcon
                  name="check_circle"
                  className="text-turquoise-dark text-title-lg shrink-0"
                />
                <span>
                  Los <strong>siete pasos</strong> proporcionan una metodología organizada para detectar problemas y proponer mejoras.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <MaterialIcon
                  name="check_circle"
                  className="text-turquoise-dark text-title-lg shrink-0"
                />
                <span>
                  Los <strong>escenarios integrados</strong> permiten comprobar que las tareas continúan entre módulos sin perder información ni contexto.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <MaterialIcon
                  name="check_circle"
                  className="text-turquoise-dark text-title-lg shrink-0"
                />
                <span>
                  La evaluación debe <strong>repetirse</strong> después de implementar mejoras para validar su impacto real.
                </span>
              </li>
            </ul>
          </div>

          {/* Cierre visual y módulos conectados */}
          <div className="lg:col-span-5 bg-navy-deep text-light-on-primary rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-turquoise-soft uppercase tracking-wider">
                Visión Clic Seguro
              </span>
              <p className="font-headline text-headline-md text-light-on-primary text-balance">
                “Evaluar para mejorar, integrar para conectar y diseñar para proteger”
              </p>
            </div>

            <div className="bg-tech-blue/40 border border-light-on-primary/15 rounded p-gutter-md flex items-center justify-between gap-gutter-xs">
              <div className="text-center flex-1">
                <MaterialIcon
                  name="monitoring"
                  className="text-turquoise-soft text-headline-md"
                />
                <p className="font-mono text-mono-sm text-light-on-primary">WEB</p>
              </div>
              <MaterialIcon name="sync_alt" className="text-turquoise text-title-lg" />
              <div className="text-center flex-1">
                <MaterialIcon
                  name="support_agent"
                  className="text-turquoise-soft text-headline-md"
                />
                <p className="font-mono text-mono-sm text-light-on-primary">CRM</p>
              </div>
              <MaterialIcon name="sync_alt" className="text-turquoise text-title-lg" />
              <div className="text-center flex-1">
                <MaterialIcon
                  name="inventory_2"
                  className="text-turquoise-soft text-headline-md"
                />
                <p className="font-mono text-mono-sm text-light-on-primary">ERP</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onGoToSection(0)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-turquoise text-navy-deep hover:bg-turquoise-soft transition-colors duration-state-change font-label text-label-lg cursor-pointer"
            >
              <MaterialIcon name="replay" className="text-title-lg" />
              <span>Volver a la portada</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
