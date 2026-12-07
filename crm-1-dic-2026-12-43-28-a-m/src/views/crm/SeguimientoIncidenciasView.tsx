import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ServiceTicket } from '../../types';

export const SeguimientoIncidenciasView: React.FC = () => {
  const {
    tickets,
    selectedTicketId,
    setSelectedTicketId,
    addTicket,
    addTicketComment,
    nodes,
    organizations,
    navigateToOps,
    downloadCsv,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState('Todos los estados');
  const [orgFilter, setOrgFilter] = useState('Todas las organizaciones');
  const [techFilter, setTechFilter] = useState('Cualquiera');

  const [commentText, setCommentText] = useState('');
  const [nextStatus, setNextStatus] = useState<ServiceTicket['status']>('En Proceso');

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newOrgId, setNewOrgId] = useState(organizations[0]?.id ?? 'los-pinos');
  const [newPriority, setNewPriority] = useState<ServiceTicket['priority']>('Alta');
  const [newNodeId, setNewNodeId] = useState('CS-003');
  const [newDesc, setNewDesc] = useState('');

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.orgName.toLowerCase().includes(q) ||
        t.reportedBy.toLowerCase().includes(q) ||
        (t.affectedNodeId ?? '').toLowerCase().includes(q);
      const matchesPrio = priorityFilter === 'Todas' || t.priority === priorityFilter;
      const matchesStatus =
        statusFilter === 'Todos los estados' || t.status === statusFilter;
      const matchesOrg =
        orgFilter === 'Todas las organizaciones' ||
        t.orgName.toLowerCase().includes(orgFilter.toLowerCase());
      const matchesTech = techFilter === 'Cualquiera' || t.assignedTech === techFilter;
      return matchesQ && matchesPrio && matchesStatus && matchesOrg && matchesTech;
    });
  }, [tickets, search, priorityFilter, statusFilter, orgFilter, techFilter]);

  const selectedTicket =
    tickets.find((t) => t.id === selectedTicketId) ?? filteredTickets[0] ?? tickets[0];

  const affectedNode =
    nodes.find((n) => n.id === (selectedTicket?.affectedNodeId || 'CS-003')) ??
    nodes.find((n) => n.id === 'CS-003') ??
    nodes[0];

  const handleResetFilters = () => {
    setSearch('');
    setPriorityFilter('Todas');
    setStatusFilter('Todos los estados');
    setOrgFilter('Todas las organizaciones');
    setTechFilter('Cualquiera');
    showToast('restart_alt', 'Filtros de incidencias restablecidos.');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const org = organizations.find((o) => o.id === newOrgId) ?? organizations[0];
    const id = `INC-2025-0${143 + tickets.length}`;
    const created: ServiceTicket = {
      id,
      title: newTitle.trim(),
      createdAt: 'Registrado Hoy — Consola CRM',
      timestampShort: 'Ahora',
      orgId: org.id,
      orgName: org.name,
      orgSector: org.location,
      reportedBy: org.contactName,
      reportedRole: org.contactRole,
      assignedTech: 'Roberto Sánchez',
      techLevel: 'Soporte Técnico Nivel 2',
      channel: 'Portal Web CRM',
      channelFolio: `Folio Web: WEB-${210 + tickets.length}`,
      priority: newPriority,
      status: 'Nueva',
      affectedNodeId: newNodeId,
      solutionSummary:
        newDesc.trim() ||
        'Ticket recién registrado en mesa de servicio CRM; pendiente diagnóstico técnico inicial.',
      gpsPoint: '19.4326, -99.1332',
      vehicleAssigned: 'Por asignar',
      logs: [
        {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          badge: 'Creación',
          text: newDesc.trim() || 'Incidencia registrada desde módulo CRM.',
          variant: 'neutral',
        },
      ],
    };
    addTicket(created);
    setNewModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    showToast('add_circle', `Incidencia ${created.id} registrada correctamente.`);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !commentText.trim()) return;
    addTicketComment(selectedTicket.id, commentText.trim(), nextStatus);
    setCommentText('');
  };

  const newCount = tickets.filter((t) => t.status === 'Nueva').length + 2;
  const inProgressCount = tickets.filter((t) => t.status === 'En Proceso').length + 1;
  const waitingCount = tickets.filter((t) => t.status === 'En Espera').length + 1;
  const resolvedCount = tickets.filter((t) => t.status === 'Resuelta' || t.status === 'Cerrada').length + 26;

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Encabezado y Acciones Principales */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span className="font-mono text-[11px] text-secondary uppercase tracking-wider font-semibold">
              CRM LoRa Mesh • Ticket Desk v2.4
            </span>
          </div>
          <h2 className="text-[24px] font-bold text-primary tracking-tight">
            Seguimiento de Incidencias de Servicio y Soporte CRM
          </h2>
          <p className="text-[14px] text-on-surface-variant max-w-3xl">
            Gestión y resolución de reportes de clientes, asistencia postventa y solicitudes de mantenimiento técnico sobre infraestructura de enlace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'bitacora_incidencias_crm.csv',
                ['ID', 'Título', 'Organización', 'Prioridad', 'Estado', 'Técnico', 'Nodo'],
                filteredTickets.map((t) => [
                  t.id,
                  t.title,
                  t.orgName,
                  t.priority,
                  t.status,
                  t.assignedTech,
                  t.affectedNodeId ?? '-',
                ])
              )
            }
            className="flex items-center gap-1.5 px-4 py-2 bg-surface-container-low hover:bg-surface-container-high text-primary text-[12px] font-semibold rounded shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">file_download</span>
            Exportar Bitácora
          </button>
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-secondary hover:bg-primary-container text-on-secondary text-[12px] font-semibold rounded shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            + Nueva Incidencia de Servicio
          </button>
        </div>
      </div>

      {/* Callout Informativo */}
      <div className="relative overflow-hidden bg-primary-container text-on-primary-container p-4 rounded-xl shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded bg-secondary/30 flex items-center justify-center shrink-0 text-secondary-container">
            <span className="material-symbols-outlined text-[24px]">info</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="text-[11px] uppercase tracking-wider text-secondary-container font-bold">
                Nota Operativa Crítica
              </span>
              <span className="px-2 py-0.5 bg-secondary/20 rounded font-mono text-[11px] text-surface font-semibold">
                Separación Funcional
              </span>
            </div>
            <p className="text-[12px] text-surface-variant">
              Este módulo gestiona incidencias de atención a clientes y soporte de servicio institucional. Las alertas críticas de emergencia SOS generadas por botones de pánico se atienden en tiempo real en la{' '}
              <button
                type="button"
                onClick={() => navigateToOps('gestion-de-incidentes')}
                className="text-secondary-fixed font-semibold underline underline-offset-2 hover:text-surface cursor-pointer"
              >
                Consola de Despacho 911
              </button>
              .
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
            <span className="font-mono text-[11px] text-primary-fixed-dim uppercase">
              SLA Objetivo: &lt; 4.0h
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed" />
          </div>
        </div>
      </div>

      {/* Pipeline KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Nuevas
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">
              mark_email_unread
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">{newCount}</span>
            <span className="text-[11px] text-error font-bold">Urgente</span>
          </div>
          <p className="text-[12px] text-on-surface-variant truncate">Requieren asignación</p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              En Proceso
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">
              engineering
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">
              {inProgressCount}
            </span>
            <span className="text-[11px] text-secondary font-bold">Activas</span>
          </div>
          <p className="text-[12px] text-on-surface-variant truncate">En campo o diagnóstico</p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              En Espera
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              hourglass_top
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="text-[30px] text-primary font-bold tabular-nums">{waitingCount}</span>
            <span className="text-[11px] text-on-surface-variant font-bold">Pausa</span>
          </div>
          <p className="text-[12px] text-on-surface-variant truncate">
            Info pendiente de cliente
          </p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between border border-outline-variant/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Resueltas Mes
            </span>
            <span className="material-symbols-outlined text-on-tertiary-container text-[20px]">
              task_alt
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-0.5">
            <span className="text-[30px] text-on-tertiary-fixed-variant font-bold tabular-nums">
              {resolvedCount}
            </span>
            <span className="text-[11px] text-on-tertiary-container font-bold">+12%</span>
          </div>
          <p className="text-[12px] text-on-surface-variant truncate">Cierre verificado</p>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1 border border-outline-variant/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Tiempo Promedio
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">timer</span>
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-[30px] text-primary font-bold tabular-nums">3.4</span>
            <span className="font-mono text-[13px] text-on-surface-variant">horas</span>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
            <div className="bg-tertiary-fixed-dim h-full w-[85%]" />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 border border-outline-variant/15">
        <div className="relative flex-1 min-w-[260px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por ID ticket, nodo, cliente, guardaparque o síntoma..."
            className="w-full pl-10 pr-4 py-2 bg-surface-container-low rounded text-[13px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-surface-container"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              flag
            </span>
            <label className="text-[11px] font-bold text-on-surface-variant uppercase">
              Prioridad:
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent text-[12px] font-semibold text-primary focus:outline-none cursor-pointer"
            >
              <option>Todas</option>
              <option>Crítica</option>
              <option>Alta</option>
              <option>Media</option>
              <option>Baja</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              swap_horiz
            </span>
            <label className="text-[11px] font-bold text-on-surface-variant uppercase">
              Estado:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-[12px] font-semibold text-primary focus:outline-none cursor-pointer"
            >
              <option>Todos los estados</option>
              <option>Nueva</option>
              <option>En Proceso</option>
              <option>En Espera</option>
              <option>Resuelta</option>
              <option>Cerrada</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              domain
            </span>
            <label className="text-[11px] font-bold text-on-surface-variant uppercase">Org:</label>
            <select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="bg-transparent text-[12px] font-semibold text-primary focus:outline-none cursor-pointer"
            >
              <option>Todas las organizaciones</option>
              <option>Los Pinos</option>
              <option>Sierra Verde</option>
              <option>Playa Azul</option>
              <option>El Roble</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              person
            </span>
            <label className="text-[11px] font-bold text-on-surface-variant uppercase">
              Técnico:
            </label>
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="bg-transparent text-[12px] font-semibold text-primary focus:outline-none cursor-pointer"
            >
              <option>Cualquiera</option>
              <option>Roberto Sánchez</option>
              <option>Elena Vega</option>
              <option>Mauricio Castro</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="w-8 h-8 flex items-center justify-center rounded bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant transition-colors cursor-pointer"
            title="Restablecer filtros"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
          </button>
        </div>
      </div>

      {/* Split Panel: 7 cols table + telemetry, 5 cols ticket details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col border border-outline-variant/15">
            <div className="p-4 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[14px] text-primary font-bold">Listado de Incidencias</span>
                <span className="px-2 py-0.5 rounded bg-secondary/10 text-secondary font-mono text-[11px] font-bold tabular-nums">
                  {filteredTickets.length} Visibles
                </span>
              </div>
              <span className="text-[11px] font-bold text-on-surface-variant">
                Orden: Más recientes
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-primary-container text-on-primary text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-4">ID / Título</th>
                    <th className="py-2.5 px-3">Organización</th>
                    <th className="py-2.5 px-3">Prioridad</th>
                    <th className="py-2.5 px-3">Estado</th>
                    <th className="py-2.5 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  {filteredTickets.map((t) => {
                    const isSelected = selectedTicket?.id === t.id;
                    return (
                      <tr
                        key={t.id}
                        onClick={() => {
                          setSelectedTicketId(t.id);
                          setNextStatus(t.status);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-secondary-fixed/30 hover:bg-secondary-fixed/40'
                            : 'bg-surface-container-lowest hover:bg-surface-container-low'
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span
                                className={`font-mono text-[11px] font-bold ${
                                  isSelected ? 'text-secondary' : 'text-on-surface-variant'
                                }`}
                              >
                                {t.id}
                              </span>
                              {isSelected && (
                                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                              )}
                              <span className="font-mono text-[11px] text-on-surface-variant">
                                {t.timestampShort}
                              </span>
                            </div>
                            <span className="text-[13px] text-primary font-bold line-clamp-1">
                              {t.title}
                            </span>
                            <span className="text-[11px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                              <span className="material-symbols-outlined text-[14px]">person</span>
                              {t.reportedBy} ({t.reportedRole})
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-col">
                            <span className="text-[12px] text-primary font-semibold">
                              {t.orgName}
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-variant">
                              {t.orgSector}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] uppercase font-bold ${
                              t.priority === 'Alta' || t.priority === 'Crítica'
                                ? 'bg-[#F2B84B]/20 text-[#7A5200]'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {t.priority === 'Alta' || t.priority === 'Crítica'
                                ? 'warning'
                                : 'flag'}
                            </span>
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] uppercase font-bold ${
                              t.status === 'En Proceso'
                                ? 'bg-secondary/15 text-secondary'
                                : t.status === 'Resuelta'
                                ? 'bg-tertiary-fixed-dim/30 text-on-tertiary-fixed-variant'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {t.status === 'En Proceso'
                                ? 'autorenew'
                                : t.status === 'Resuelta'
                                ? 'check_circle'
                                : 'lock'}
                            </span>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicketId(t.id);
                              setNextStatus(t.status);
                            }}
                            className={`px-2.5 py-1.5 rounded text-[11px] uppercase font-bold cursor-pointer ${
                              isSelected
                                ? 'bg-secondary text-on-secondary shadow-sm'
                                : 'bg-surface-container hover:bg-surface-container-high text-primary'
                            }`}
                          >
                            {isSelected ? 'Ver Ficha' : 'Detalle'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-surface-container-low flex items-center justify-between text-on-surface-variant font-mono text-[11px]">
              <span>Mostrando 1 - {filteredTickets.length} de {30 + tickets.length} registros totales</span>
              <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-bold">1</span>
            </div>
          </div>

          {/* Live LoRa Telemetry for affected node */}
          {affectedNode && (
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col gap-3 border border-outline-variant/15">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    sensors
                  </span>
                  <span className="text-[14px] text-primary font-bold">
                    Telemetría LoRa en Vivo • Nodo Afectado [{affectedNode.id}]
                  </span>
                </div>
                <span
                  className={`font-mono text-[11px] px-2 py-0.5 rounded font-bold ${
                    affectedNode.batteryPct < 25
                      ? 'text-error bg-error-container/50'
                      : 'text-on-tertiary-fixed-variant bg-tertiary-fixed/40'
                  }`}
                >
                  {affectedNode.batteryPct < 25 ? 'Degradación Detectada' : 'Enlace Nominal'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-surface-container-low rounded flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Nivel Batería LiFePO4
                  </span>
                  <div className="flex items-baseline gap-2 my-1">
                    <span
                      className={`text-[20px] font-bold tabular-nums ${
                        affectedNode.batteryPct < 25 ? 'text-error' : 'text-primary'
                      }`}
                    >
                      {affectedNode.batteryPct}%
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {affectedNode.voltage}
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        affectedNode.batteryPct < 25 ? 'bg-error' : 'bg-tertiary-container'
                      }`}
                      style={{ width: `${affectedNode.batteryPct}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 bg-surface-container-low rounded flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Carga Fotovoltaica
                  </span>
                  <div className="flex items-baseline gap-1.5 my-1">
                    <span className="text-[20px] text-primary font-bold tabular-nums">
                      {affectedNode.solarWatts}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {affectedNode.batteryPct < 25 ? '/ Umbral Bajo' : '/ Nominal'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    Panel Solar 12V 10W
                  </span>
                </div>

                <div className="p-3 bg-surface-container-low rounded flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase">
                    Enlace Mesh • RSSI
                  </span>
                  <div className="flex items-baseline gap-1.5 my-1">
                    <span className="text-[20px] text-primary font-bold tabular-nums">
                      {affectedNode.rssi}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      dBm • SNR {affectedNode.snr}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-on-tertiary-fixed-variant font-bold">
                    {affectedNode.hops} Hop → GW Central
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Detailed Ticket Inspection (5 cols) */}
        {selectedTicket && (
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-surface-container-lowest rounded-xl shadow-md p-6 flex flex-col gap-4 border border-outline-variant/20">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] text-secondary font-bold">
                      {selectedTicket.id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[11px] uppercase font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">autorenew</span>
                      {selectedTicket.status}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F2B84B]/20 text-[#7A5200] text-[11px] uppercase font-bold">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    Prioridad {selectedTicket.priority}
                  </span>
                </div>
                <h3 className="text-[19px] text-primary font-bold leading-snug">
                  {selectedTicket.title}
                </h3>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  {selectedTicket.createdAt}
                </span>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-surface-container-low rounded-lg">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                    Organización
                  </span>
                  <span className="text-[13px] text-primary font-semibold">
                    {selectedTicket.orgName}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {selectedTicket.orgSector}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                    Reportado Por
                  </span>
                  <span className="text-[13px] text-primary font-semibold">
                    {selectedTicket.reportedBy}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {selectedTicket.reportedRole}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                    Agente Responsable
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      verified_user
                    </span>
                    <span className="text-[13px] text-primary font-bold">
                      {selectedTicket.assignedTech}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {selectedTicket.techLevel}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase">
                    Canal de Reporte
                  </span>
                  <span className="text-[13px] text-primary">{selectedTicket.channel}</span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {selectedTicket.channelFolio}
                  </span>
                </div>
              </div>

              {/* Solution Applied */}
              <div className="flex flex-col gap-1.5 p-4 bg-secondary-fixed/20 rounded-lg">
                <div className="flex items-center gap-1.5 text-secondary">
                  <span className="material-symbols-outlined text-[18px]">build_circle</span>
                  <span className="text-[11px] uppercase font-bold tracking-wider">
                    Solución / Acciones Aplicadas
                  </span>
                </div>
                <p className="text-[13px] text-primary">{selectedTicket.solutionSummary}</p>
                <div className="flex items-center gap-2 pt-1 text-on-surface-variant font-mono text-[11px] flex-wrap">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                    Punto GPS: {selectedTicket.gpsPoint}
                  </span>
                  <span>•</span>
                  <span>{selectedTicket.vehicleAssigned}</span>
                </div>
              </div>

              {/* Bitácora Timeline */}
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] text-primary font-bold">
                    Bitácora de Seguimiento • Historial
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {selectedTicket.logs.length} Registros
                  </span>
                </div>

                <div className="relative pl-6 flex flex-col gap-3.5 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
                  {selectedTicket.logs.map((entry, idx) => (
                    <div key={idx} className="relative flex flex-col gap-0.5">
                      <div
                        className={`absolute -left-[22px] top-1 w-3 h-3 rounded-full ${
                          entry.variant === 'neutral' ? 'bg-outline-variant' : 'bg-secondary'
                        }`}
                      />
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            entry.variant === 'neutral' ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {entry.time}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            entry.variant === 'neutral'
                              ? 'bg-surface-container text-on-surface-variant'
                              : 'bg-secondary/15 text-secondary'
                          }`}
                        >
                          {entry.badge}
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface">{entry.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Comment Form */}
              <form
                onSubmit={handleAddComment}
                className="p-4 bg-surface-container-low rounded-lg flex flex-col gap-2.5 mt-1"
              >
                <span className="text-[12px] text-primary font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">add_comment</span>
                  Agregar Nuevo Comentario o Actualización de Estado
                </span>
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Escriba aquí las notas de la intervención técnica, diagnóstico de hardware o acuerdo telefónico con el cliente..."
                  className="w-full p-2.5 bg-surface-container-lowest rounded text-[12px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-secondary"
                />
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] font-bold text-on-surface-variant uppercase shrink-0">
                      Cambiar a:
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value as ServiceTicket['status'])}
                      className="bg-surface-container-lowest px-2.5 py-1.5 rounded text-[11px] font-semibold text-primary focus:outline-none cursor-pointer"
                    >
                      <option value="En Proceso">En Proceso</option>
                      <option value="En Espera">En Espera de Información</option>
                      <option value="Resuelta">Resuelta (Verificación)</option>
                      <option value="Cerrada">Cerrada Definitiva</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-secondary hover:bg-primary-container text-on-secondary rounded text-[12px] font-semibold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">send</span>
                    Guardar y Notificar a Cliente
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Modal Nueva Incidencia */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTicket}
            className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Registrar Nueva Incidencia de Servicio</h3>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Título / Síntoma Reportado *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Mantenimiento preventivo de panel solar en nodo CS-005"
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                    Organización
                  </label>
                  <select
                    value={newOrgId}
                    onChange={(e) => setNewOrgId(e.target.value)}
                    className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                  >
                    {organizations.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                    Prioridad
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as ServiceTicket['priority'])}
                    className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                  >
                    <option value="Crítica">Crítica</option>
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Nodo LoRa Asociado
                </label>
                <select
                  value={newNodeId}
                  onChange={(e) => setNewNodeId(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px] font-mono"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id} — {n.location}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Descripción del Reporte
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Detalles técnicos o solicitud del cliente..."
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
                >
                  Crear Ticket CRM
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
