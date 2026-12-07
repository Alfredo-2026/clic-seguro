import React, { useState } from 'react';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Download,
  HardHat,
  Mail,
  MapPin,
  Network,
  Phone,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useErp } from '../context/ErpContext';
import { COST_DISTRIBUTION_DATA, MONTHLY_CHART_DATA } from '../data/seedData';
import type { MaintenanceTicket, NavRoute } from '../types/erp';
import { downloadCsv, formatMXN } from '../utils/formatters';

export const SecondaryModulesView: React.FC<{ route: NavRoute }> = ({ route }) => {
  const {
    suppliers,
    fieldProjects,
    maintenanceTickets,
    addMaintenanceTicket,
    updateMaintenanceStatus,
    traceability,
    crmScmLinks,
    salesOperations,
    purchaseOrders,
    inventory,
    lastSyncLabel,
    isSyncing,
    triggerSync,
    setActiveRoute,
    setPendingAction,
    resetDemoData,
    pushToast,
  } = useErp();

  const [traceFilter, setTraceFilter] = useState<string>('Todos');
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [ticketNode, setTicketNode] = useState('CS-018');
  const [ticketProject, setTicketProject] = useState(fieldProjects[0]?.name ?? 'Parque Natural Sierra Verde');
  const [ticketType, setTicketType] = useState<'Correctivo' | 'Preventivo'>('Preventivo');
  const [ticketSummary, setTicketSummary] = useState('');
  const [loraPollingSec, setLoraPollingSec] = useState('30');
  const [autoScmReserve, setAutoScmReserve] = useState(true);

  if (route === 'gestion-de-proveedores') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              SCM · Padrón Certificado
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Gestión de Proveedores
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Evaluación de cumplimiento ISO, lead-times logísticos y contratos vigentes para
              componentes LoRaWAN y fotovoltaicos.
            </p>
          </div>
          <button
            onClick={() => {
              setPendingAction('open-purchase-modal');
              setActiveRoute('compras-y-adquisiciones');
            }}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors flex items-center gap-2 shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Generar Orden a Proveedor</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-primary">{sup.id}</span>
                    <span className="text-[11px] text-tertiary font-semibold flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5" /> ISO Validado
                    </span>
                  </div>
                  <h2 className="text-[16px] font-bold text-on-surface mt-1">{sup.name}</h2>
                  <div className="text-[12px] text-on-surface-variant font-mono mt-0.5">
                    RFC: {sup.rfc} · {sup.city}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-surface-container text-[11px] font-semibold text-on-surface">
                  {sup.totalOrders} OCs
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-surface-container-low text-[12px]">
                <div>
                  <div className="text-[10px] text-outline uppercase">Cumplimiento</div>
                  <div className="font-mono font-bold text-tertiary tabular-nums">
                    {sup.complianceRate}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-outline uppercase">Lead Time</div>
                  <div className="font-mono font-bold text-on-surface tabular-nums">
                    {sup.leadTimeDays} días
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-outline uppercase">Especialidad</div>
                  <div className="font-semibold text-on-surface truncate">{sup.category}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-on-surface-variant border-t border-surface-container pt-3">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {sup.contactName}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3.5 h-3.5" /> {sup.phone}
                  </span>
                </div>
                <button
                  onClick={() =>
                    pushToast('Ficha de contacto lista', `${sup.email} · Contrato vigente 2025.`, 'info')
                  }
                  className="text-primary font-semibold hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" /> Contactar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'costos-y-presupuestos') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              ERP Finanzas · Ejercicio 2025
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Costos y Presupuestos
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Control presupuestal de partidas operativas, costos de despliegue en campo y márgenes
              por proyecto LoRa.
            </p>
          </div>
          <button
            onClick={() => {
              downloadCsv(
                'Clic_Seguro_Costos_Presupuestos_2025.csv',
                ['Partida', 'Participación %', 'Ejercido (k MXN)'],
                COST_DISTRIBUTION_DATA.map((c) => [c.label, `${c.percent}%`, c.amountK])
              );
              pushToast('Presupuesto exportado', 'Desglose de partidas 2025 descargado en CSV.');
            }}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Partidas</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
            <div className="text-[11px] uppercase text-outline font-semibold">
              Presupuesto Ejercido YTD
            </div>
            <div className="text-[28px] font-bold text-on-surface font-mono tabular-nums mt-1">
              {formatMXN(534200)} MXN
            </div>
            <div className="text-[12px] text-tertiary font-semibold mt-1">
              Dentro de techo autorizado ($650,000 MXN)
            </div>
          </div>
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
            <div className="text-[11px] uppercase text-outline font-semibold">
              Margen Neto Operativo
            </div>
            <div className="text-[28px] font-bold text-tertiary font-mono tabular-nums mt-1">
              61.4%
            </div>
            <div className="text-[12px] text-on-surface-variant mt-1">
              Ratio Ingreso/Gasto: 2.71x
            </div>
          </div>
          <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm">
            <div className="text-[11px] uppercase text-outline font-semibold">
              Costo Promedio por Nodo
            </div>
            <div className="text-[28px] font-bold text-primary font-mono tabular-nums mt-1">
              {formatMXN(3684)} MXN
            </div>
            <div className="text-[12px] text-on-surface-variant mt-1">
              Hardware + Ensamble + Despliegue
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
          <h2 className="text-[16px] font-bold text-on-surface mb-4">
            Desglose por Partida Presupuestal (2025)
          </h2>
          <div className="flex flex-col gap-4">
            {COST_DISTRIBUTION_DATA.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-on-surface">{item.label}</span>
                  <span className="font-mono font-bold text-on-surface tabular-nums">
                    ${item.amountK.toFixed(1)}k MXN ({item.percent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (route === 'instalaciones-y-proyectos') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              Despliegue en Campo · LoRaWAN 915MHz
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Instalaciones y Proyectos
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Supervisión de torres gateway, postes solares y botones de emergencia en reservas
              naturales y corredores municipales.
            </p>
          </div>
          <button
            onClick={() => {
              setPendingAction('open-sales-drawer');
              setActiveRoute('ventas-y-servicios');
            }}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Proyecto de Campo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fieldProjects.map((project) => (
            <div
              key={project.id}
              className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-48 w-full">
                <ImageWithFallback
                  src={project.imageUrl}
                  alt={project.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-tertiary text-on-tertiary text-[10px] font-bold uppercase">
                  {project.badgeText}
                </span>
                <div className="absolute bottom-3 left-3 right-3 text-on-primary">
                  <h3 className="text-[16px] font-bold">{project.name}</h3>
                  <p className="text-[12px] opacity-90">{project.location}</p>
                </div>
              </div>
              <div className="p-4 flex flex-col gap-2.5 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Cliente CRM:</span>
                  <span className="font-semibold text-on-surface">{project.clientOrg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Telemetría RF:</span>
                  <span className="font-mono font-semibold text-primary tabular-nums">
                    SNR {project.snrDb} · {project.rssiDbm}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Disponibilidad Uptime:</span>
                  <span className="font-mono font-bold text-tertiary tabular-nums">
                    {project.uptimePercent}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'mantenimiento') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              Soporte Técnico & Brigadas
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Mantenimiento de Red LoRa
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Gestión de tickets preventivos y correctivos para celdas LiFePO4, paneles solares y
              recalibración de enlace.
            </p>
          </div>
          <button
            onClick={() => setNewTicketOpen((v) => !v)}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors flex items-center gap-2 shrink-0"
          >
            <Wrench className="w-4 h-4" />
            <span>+ Programar Mantenimiento</span>
          </button>
        </div>

        {newTicketOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addMaintenanceTicket({
                nodeId: ticketNode,
                projectName: ticketProject,
                type: ticketType,
                priority: ticketType === 'Correctivo' ? 'Alta' : 'Media',
                status: 'Pendiente',
                assignedBrigade: 'Brigada Alpha (Ing. David Ramos)',
                scheduledDate: '30 Mar 2025',
                summary:
                  ticketSummary || 'Inspección general de batería solar y prueba de botón SOS.',
                snrDb: '+8.8 dB',
              });
              setNewTicketOpen(false);
              setTicketSummary('');
            }}
            className="bg-surface-container-lowest p-5 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                ID Nodo
              </label>
              <input
                type="text"
                required
                value={ticketNode}
                onChange={(e) => setTicketNode(e.target.value)}
                className="w-full h-9 px-3 mt-1 rounded bg-surface-container-low font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                Proyecto
              </label>
              <select
                value={ticketProject}
                onChange={(e) => setTicketProject(e.target.value)}
                className="w-full h-9 px-3 mt-1 rounded bg-surface-container-low text-[13px]"
              >
                {fieldProjects.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase text-on-surface-variant">
                Tipo
              </label>
              <select
                value={ticketType}
                onChange={(e) => setTicketType(e.target.value as 'Correctivo' | 'Preventivo')}
                className="w-full h-9 px-3 mt-1 rounded bg-surface-container-low text-[13px]"
              >
                <option value="Preventivo">Preventivo</option>
                <option value="Correctivo">Correctivo</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded bg-tertiary text-on-tertiary text-[13px] font-semibold"
            >
              Crear Ticket
            </button>
            <div className="md:col-span-4">
              <input
                type="text"
                value={ticketSummary}
                onChange={(e) => setTicketSummary(e.target.value)}
                placeholder="Descripción de la intervención técnica..."
                className="w-full h-9 px-3 rounded bg-surface-container-low text-[13px]"
              />
            </div>
          </form>
        )}

        <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-surface-container-low text-[11px] uppercase font-semibold text-on-surface-variant">
                <tr>
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Nodo / Proyecto</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Brigada Asignada</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {maintenanceTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-surface-container-low/60">
                    <td className="py-3 px-4 font-mono font-bold text-primary">{t.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-on-surface">
                        {t.nodeId} · {t.projectName}
                      </div>
                      <div className="text-[11.5px] text-on-surface-variant">{t.summary}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          t.type === 'Correctivo'
                            ? 'bg-error-container text-error'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">{t.assignedBrigade}</td>
                    <td className="py-3 px-4 font-mono text-[12px]">{t.scheduledDate}</td>
                    <td className="py-3 px-4 font-semibold">
                      <span
                        className={
                          t.status === 'Concluido'
                            ? 'text-tertiary'
                            : t.status === 'En Ruta'
                              ? 'text-primary'
                              : 'text-secondary'
                        }
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {t.status !== 'Concluido' ? (
                        <button
                          onClick={() =>
                            updateMaintenanceStatus(
                              t.id,
                              t.status === 'Pendiente' ? 'En Ruta' : 'Concluido'
                            )
                          }
                          className="px-2.5 py-1 rounded bg-primary text-on-primary text-[11px] font-semibold"
                        >
                          {t.status === 'Pendiente' ? 'Despachar' : 'Concluir'}
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-tertiary">100% Validado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (route === 'trazabilidad') {
    const filteredEvents =
      traceFilter === 'Todos'
        ? traceability
        : traceability.filter((e) => e.category === traceFilter);
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              Auditoría & Bitácora ERP
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Trazabilidad Integral de Operaciones
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Registro cronológico inmutable de compras, ingresos a almacén, aprobaciones CRM y
              mantenimiento en campo.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['Todos', 'Compra', 'Servicio', 'Almacén', 'Mantenimiento'].map((cat) => (
              <button
                key={cat}
                onClick={() => setTraceFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                  traceFilter === cat
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm">
          <div className="relative pl-6 flex flex-col gap-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
            {filteredEvents.map((evt) => (
              <div key={evt.id} className="relative flex flex-col gap-1">
                <span className="absolute -left-[25px] top-1 w-3.5 h-3.5 rounded-full bg-primary ring-4 ring-surface-container-lowest" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-primary">
                    {evt.title} · {evt.referenceId}
                  </span>
                  <span className="font-mono text-[11px] text-outline">{evt.timestamp}</span>
                </div>
                <p className="text-[13.5px] text-on-surface">{evt.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded bg-surface-container text-[11px] text-on-surface-variant">
                    {evt.badgeText}
                  </span>
                  <span className="font-mono text-[11px] text-tertiary font-semibold">
                    {evt.metaText}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (route === 'integracion-crm-y-scm') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              Arquitectura Bidireccional
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Integración CRM & SCM
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Último pulso API: {lastSyncLabel} · Conexión activa entre cartera comercial CRM y
              abastecimiento de almacén SCM.
            </p>
          </div>
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container flex items-center gap-2 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Forzar Sincronización'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {crmScmLinks.map((link) => (
            <div
              key={link.id}
              className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                    link.system === 'CRM'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-secondary-container text-on-secondary-container'
                  }`}
                >
                  Conector {link.system}
                </span>
                <span className="text-[11px] text-tertiary font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Operativo
                </span>
              </div>
              <h3 className="text-[16px] font-bold text-on-surface">{link.entityName}</h3>
              <div className="flex items-center justify-between text-[13px] text-on-surface-variant">
                <span>{link.stageOrDetail}</span>
                <span className="font-mono font-bold text-on-surface">{link.metricValue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'reportes-empresariales') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              Inteligencia de Negocio ERP
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Reportes Empresariales
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Descarga de estados consolidados de ventas, adquisiciones e inventario valuado en MXN.
            </p>
          </div>
          <button
            onClick={() => {
              downloadCsv(
                'Clic_Seguro_Comparativo_Mensual.csv',
                ['Mes', 'Ventas (k MXN)', 'Compras (k MXN)'],
                MONTHLY_CHART_DATA.map((m) => [m.month, m.ventasK, m.comprasK])
              );
              pushToast('Serie mensual exportada', 'Archivo Clic_Seguro_Comparativo_Mensual.csv descargado.');
            }}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-[13px] font-semibold flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Serie Mensual</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Reporte Comercial CRM',
              desc: `${salesOperations.length} operaciones registradas con desglose de nodos y entornos.`,
              action: () => {
                downloadCsv(
                  'Reporte_Comercial_CRM.csv',
                  ['ID', 'Organización', 'Nodos', 'Monto MXN', 'Estado'],
                  salesOperations.map((s) => [s.id, s.organization, s.nodesCount, s.estimatedAmount, s.status])
                );
                pushToast('Reporte CRM descargado');
              },
            },
            {
              title: 'Libro de Adquisiciones SCM',
              desc: `${purchaseOrders.length} órdenes de compra con proveedores e impuestos simulados.`,
              action: () => {
                downloadCsv(
                  'Libro_Adquisiciones_SCM.csv',
                  ['ID', 'Proveedor', 'Componentes', 'Total MXN', 'Estado'],
                  purchaseOrders.map((p) => [p.id, p.supplierName, p.componentSummary, p.totalWithTax, p.status])
                );
                pushToast('Libro SCM descargado');
              },
            },
            {
              title: 'Valuación de Inventario PEPS',
              desc: `${inventory.length} referencias maestras con ubicación física en rack.`,
              action: () => {
                downloadCsv(
                  'Valuacion_Inventario_PEPS.csv',
                  ['SKU', 'Componente', 'Stock', 'Costo Unit.', 'Valor Total MXN'],
                  inventory.map((i) => [i.sku, i.name, i.stock, i.unitCost, i.stock * i.unitCost])
                );
                pushToast('Valuación PEPS descargada');
              },
            },
          ].map((rep) => (
            <div
              key={rep.title}
              className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <BarChart3 className="w-6 h-6 text-primary mb-2" />
                <h3 className="text-[15px] font-bold text-on-surface">{rep.title}</h3>
                <p className="text-[12.5px] text-on-surface-variant mt-1">{rep.desc}</p>
              </div>
              <button
                onClick={rep.action}
                className="w-full py-2 rounded-lg bg-surface-container hover:bg-primary hover:text-on-primary text-on-surface text-[12.5px] font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Descargar CSV</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'monitoreo-lora') {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-tertiary">
              Telemetría Activa · Banda ISM 915 MHz
            </span>
            <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
              Monitoreo de Red LoRaWAN
            </h1>
            <p className="text-[13.5px] text-on-surface-variant mt-1">
              Gateway Maestro GW-LATAM-09 · 5 redes activas con redundancia Mesh y latencia media
              de 42ms.
            </p>
          </div>
          <button
            onClick={triggerSync}
            className="h-10 px-4 rounded-lg bg-tertiary text-on-tertiary text-[13px] font-semibold flex items-center gap-2 shrink-0"
          >
            <Radio className="w-4 h-4" />
            <span>Verificar Latido Mesh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fieldProjects.map((p) => (
            <div key={p.id} className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] font-bold text-primary">{p.id}</span>
                <span className="px-2 py-0.5 rounded bg-tertiary/10 text-tertiary text-[11px] font-semibold">
                  {p.uptimePercent}% Uptime
                </span>
              </div>
              <h3 className="text-[15px] font-bold text-on-surface">{p.name}</h3>
              <div className="grid grid-cols-2 gap-2 text-[12px] bg-surface-container-low p-3 rounded-lg">
                <div>
                  <span className="text-outline block text-[10px]">SNR</span>
                  <span className="font-mono font-bold text-tertiary">{p.snrDb}</span>
                </div>
                <div>
                  <span className="text-outline block text-[10px]">RSSI</span>
                  <span className="font-mono font-bold text-primary">{p.rssiDbm}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Configuración y Administración
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Administración ERP v2.4
          </span>
          <h1 className="text-[24px] font-bold text-on-surface mt-0.5">
            Configuración y Administración
          </h1>
          <p className="text-[13.5px] text-on-surface-variant mt-1">
            Parámetros de entorno demo, intervalos de telemetría LoRa y restauración de datos de
            fábrica.
          </p>
        </div>
        <button
          onClick={resetDemoData}
          className="h-10 px-4 rounded-lg bg-error-container text-error text-[13px] font-semibold hover:bg-error hover:text-on-error transition-colors flex items-center gap-2 shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restaurar Datos Demo</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px]">
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-on-surface flex items-center gap-2">
            <Sliders className="w-4 h-4 text-primary" />
            Intervalo de Polling Telemetría LoRa (segundos)
          </label>
          <select
            value={loraPollingSec}
            onChange={(e) => {
              setLoraPollingSec(e.target.value);
              pushToast('Frecuencia de telemetría actualizada', `Nuevo ciclo: cada ${e.target.value}s.`);
            }}
            className="h-10 px-3 rounded-lg bg-surface-container-low"
          >
            <option value="15">15 segundos (Alta frecuencia)</option>
            <option value="30">30 segundos (Recomendado)</option>
            <option value="60">60 segundos (Ahorro energético)</option>
          </select>
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low">
          <div>
            <div className="font-semibold text-on-surface">
              Reserva Automática SCM al Aprobar Venta
            </div>
            <div className="text-[12px] text-on-surface-variant">
              Descuenta disponibilidad en bodega al aprobar cotizaciones CRM
            </div>
          </div>
          <button
            onClick={() => {
              setAutoScmReserve((v) => !v);
              pushToast('Preferencia SCM guardada');
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold text-[12px] ${
              autoScmReserve
                ? 'bg-tertiary text-on-tertiary'
                : 'bg-surface-container-high text-on-surface-variant'
            }`}
          >
            {autoScmReserve ? 'Activada' : 'Desactivada'}
          </button>
        </div>
      </div>
    </div>
  );
};
