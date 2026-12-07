import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DESIGN_ASSETS } from '../../data/clicSeguroData';
import { ResilientImage } from '../../components/ui/ResilientImage';
import { ClientOrganization } from '../../types';

type DrawerTab = 'general' | 'contactos' | 'interacciones' | 'incidencias' | 'sla';

export const ClientesOrganizacionesView: React.FC = () => {
  const {
    organizations,
    selectedOrgId,
    setSelectedOrgId,
    addOrganization,
    updateOrganization,
    tickets,
    navigateToOps,
    navigateToCrm,
    showToast,
    downloadCsv,
  } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Todos los Tipos');
  const [statusFilter, setStatusFilter] = useState('Todos los Estados');
  const [ownerFilter, setOwnerFilter] = useState('Todos los Responsables');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('general');
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [fullSheetOpen, setFullSheetOpen] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<ClientOrganization['type']>('Parque Natural (Público)');
  const [newContact, setNewContact] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newNodes, setNewNodes] = useState('10');
  const [newOwner, setNewOwner] = useState('Lic. Roberto Sánchez');

  // Edit form state
  const [editSla, setEditSla] = useState('');
  const [editStatus, setEditStatus] = useState<ClientOrganization['status']>('Activo');
  const [editLocation, setEditLocation] = useState('');

  const filteredOrgs = useMemo(() => {
    return organizations.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.contactName.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q);
      const matchesType =
        typeFilter === 'Todos los Tipos' ||
        o.type.toLowerCase().includes(typeFilter.toLowerCase());
      const matchesStatus =
        statusFilter === 'Todos los Estados' ||
        (statusFilter === 'Seguimiento Pendiente'
          ? o.status === 'Seguimiento Pend.'
          : o.status === statusFilter);
      const matchesOwner =
        ownerFilter === 'Todos los Responsables' || o.accountOwner === ownerFilter;
      return matchesQ && matchesType && matchesStatus && matchesOwner;
    });
  }, [organizations, search, typeFilter, statusFilter, ownerFilter]);

  const selectedOrg =
    organizations.find((o) => o.id === selectedOrgId) ?? filteredOrgs[0] ?? organizations[0];

  const orgTickets = tickets.filter((t) => t.orgId === selectedOrg?.id);

  const handleCreateOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const words = newName.trim().split(/\s+/);
    const initials = (
      (words[0]?.[0] || 'O') + (words[1]?.[0] || words[0]?.[1] || 'R')
    ).toUpperCase();
    const code = `${initials}-LORA-0${organizations.length + 1}`;
    const nodeCount = Math.max(1, Number(newNodes) || 10);

    const created: ClientOrganization = {
      id: `org-${Date.now()}`,
      code,
      initials,
      name: newName.trim(),
      type: newType,
      contactName: newContact.trim() || 'Mtra. Claudia Solís',
      contactRole: newRole.trim() || 'Jefa de Guardaparques',
      contactEmail: newEmail.trim() || 'contacto@entidad.org',
      contactPhone: newPhone.trim() || '+52 55 4000 1200',
      nodesCount: nodeCount,
      gatewayLabel: `${nodeCount} Nodos · Gateway Nuevo`,
      location: newLocation.trim() || 'Sector Protegido Central',
      status: 'En Implementación',
      csat: 4.8,
      accountOwner: newOwner,
      lastVisit: 'Prospección / Alta Inicial (Hoy)',
      lastVisitBy: newOwner,
      slaTier: 'Oro (Soporte 24/7)',
      slaExpiry: 'Vence: Nov 2027',
      recentLogs: [
        { icon: 'add_business', text: 'Alta institucional registrada en CRM LoRa', date: 'Hoy' },
      ],
      rssiSample: '-78 dBm',
      meshHopsSample: 2,
    };

    addOrganization(created);
    setModalOpen(false);
    setNewName('');
    setNewContact('');
    setNewRole('');
    setNewEmail('');
    setNewPhone('');
    setNewLocation('');
    showToast('add_business', `Organización "${created.name}" (${created.code}) registrada.`);
  };

  const openEditModal = () => {
    if (!selectedOrg) return;
    setEditSla(selectedOrg.slaTier);
    setEditStatus(selectedOrg.status);
    setEditLocation(selectedOrg.location);
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) return;
    updateOrganization(selectedOrg.id, {
      slaTier: editSla,
      status: editStatus,
      location: editLocation,
    });
    setEditModalOpen(false);
    showToast('edit', `Ficha de ${selectedOrg.name} actualizada.`);
  };

  const getStatusBadge = (status: ClientOrganization['status']) => {
    if (status === 'Activo') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-tertiary-fixed/30 text-on-tertiary-fixed-variant text-[11px] font-bold uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-fixed-variant" />
          Activo
        </span>
      );
    }
    if (status === 'En Implementación') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed-variant text-[11px] font-bold uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          En Implementación
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-bold uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
        {status}
      </span>
    );
  };

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* Top Context Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-secondary mb-0.5">
            <span className="material-symbols-outlined text-[16px]">corporate_fare</span>
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">
              Entidades Federadas &amp; Red LoRa MESH
            </span>
          </div>
          <h2 className="text-[24px] font-bold text-primary tracking-tight">
            Directorio de Organizaciones y Clientes
          </h2>
          <p className="text-[14px] text-on-surface-variant max-w-3xl mt-0.5">
            Gestión centralizada de instituciones públicas, reservas naturales, operadores turísticos y parques con tecnología Clic Seguro.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'directorio_organizaciones_clic_seguro.csv',
                ['Clave', 'Organización', 'Tipo', 'Contacto', 'Correo', 'Nodos LoRa', 'Estado', 'CSAT'],
                filteredOrgs.map((o) => [
                  o.code,
                  o.name,
                  o.type,
                  o.contactName,
                  o.contactEmail,
                  o.nodesCount,
                  o.status,
                  o.csat,
                ])
              )
            }
            className="flex items-center gap-1.5 px-3.5 py-2 bg-surface-container-lowest text-primary hover:bg-surface-container rounded shadow-sm transition-colors text-[12px] font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Exportar Directorio
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-secondary hover:bg-primary-container text-on-secondary rounded shadow-sm transition-colors text-[12px] font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_business</span>
            + Registrar Nueva Organización
          </button>
        </div>
      </div>

      {/* Metric Badges Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Total Entidades
            </span>
            <span className="text-[30px] text-primary font-bold tabular-nums">
              {43 + organizations.length}
            </span>
            <span className="font-mono text-[11px] text-tertiary-container mt-0.5 flex items-center gap-1 font-semibold">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +3 este trimestre
            </span>
          </div>
          <div className="w-12 h-12 rounded bg-surface-container-low flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[26px]">domain</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Nodos Mesh En Línea
            </span>
            <span className="text-[30px] text-primary font-bold tabular-nums">
              {270 + organizations.reduce((acc, o) => acc + o.nodesCount, 0)}
            </span>
            <span className="font-mono text-[11px] text-on-tertiary-container mt-0.5 flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container" />
              99.4% Operatividad
            </span>
          </div>
          <div className="w-12 h-12 rounded bg-surface-container-low flex items-center justify-center text-tertiary-container">
            <span className="material-symbols-outlined text-[26px]">cell_tower</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              En Implementación
            </span>
            <span className="text-[30px] text-secondary font-bold tabular-nums">
              {5 + organizations.filter((o) => o.status === 'En Implementación').length}
            </span>
            <span className="font-mono text-[11px] text-secondary mt-0.5">
              Gateways por certificar
            </span>
          </div>
          <div className="w-12 h-12 rounded bg-surface-container-low flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[26px]">settings_input_antenna</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Satisfacción CSAT
            </span>
            <span className="text-[30px] text-primary font-bold tabular-nums">4.84</span>
            <span className="font-mono text-[11px] text-tertiary-container mt-0.5 flex items-center gap-1 font-semibold">
              <span className="material-symbols-outlined text-[14px]">star</span>
              Promedio Global
            </span>
          </div>
          <div className="w-12 h-12 rounded bg-surface-container-low flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[26px]">recommend</span>
          </div>
        </div>
      </div>

      {/* Filters & View Selector Controls */}
      <div className="bg-surface-container-lowest p-4 rounded shadow-sm border border-outline-variant/15">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, contacto, clave de radio o ubicación..."
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low text-on-surface rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <label className="text-[11px] font-bold uppercase text-on-surface-variant hidden sm:inline">
                Tipo:
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2.5 py-2 bg-surface-container-low text-on-surface rounded text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                <option>Todos los Tipos</option>
                <option>Parque Natural</option>
                <option>Reserva Ecológica</option>
                <option>Zona Costera</option>
                <option>Empresa Privada</option>
                <option>Institución Pública</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[11px] font-bold uppercase text-on-surface-variant hidden sm:inline">
                Estado:
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-2 bg-surface-container-low text-on-surface rounded text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                <option>Todos los Estados</option>
                <option>Activo</option>
                <option>En Implementación</option>
                <option>Seguimiento Pendiente</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-[11px] font-bold uppercase text-on-surface-variant hidden sm:inline">
                Cuenta:
              </label>
              <select
                value={ownerFilter}
                onChange={(e) => setOwnerFilter(e.target.value)}
                className="px-2.5 py-2 bg-surface-container-low text-on-surface rounded text-[12px] font-semibold focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                <option>Todos los Responsables</option>
                <option>Lic. Roberto Sánchez</option>
                <option>Ing. Valeria Morales</option>
                <option>Tec. Mateo Delgado</option>
              </select>
            </div>

            <div className="flex items-center bg-surface-container-low p-1 rounded ml-auto">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1 rounded flex items-center justify-center cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
                title="Vista Tabla Detallada"
              >
                <span className="material-symbols-outlined text-[18px]">table_rows</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded flex items-center justify-center cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container'
                }`}
                title="Vista Cuadrícula / Tarjetas"
              >
                <span className="material-symbols-outlined text-[18px]">grid_view</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Workspace: Dual-Pane Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left List / Grid (7 cols) */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded shadow-sm overflow-hidden flex flex-col border border-outline-variant/15">
          <div className="px-4 py-3 bg-primary text-on-primary flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-secondary-container">
                shield
              </span>
              <span className="text-[13px] font-bold tracking-wide uppercase">
                Entidades Registradas ({filteredOrgs.length} Mostradas de {43 + organizations.length})
              </span>
            </div>
            <span className="font-mono text-[11px] text-primary-fixed-dim uppercase">
              Filtro: {statusFilter === 'Todos los Estados' ? 'Activas y Prioritarias' : statusFilter}
            </span>
          </div>

          {viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-low text-on-surface-variant">
                  <tr>
                    <th className="py-2.5 px-4 text-[11px] font-bold uppercase tracking-wider">
                      Organización
                    </th>
                    <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                      Contacto Operativo
                    </th>
                    <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                      Red LoRa
                    </th>
                    <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                      CSAT
                    </th>
                    <th className="py-2.5 px-4 text-right text-[11px] font-bold uppercase tracking-wider">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody className="text-on-surface text-[12px] divide-y divide-surface-container">
                  {filteredOrgs.map((org) => {
                    const isSelected = selectedOrg?.id === org.id;
                    return (
                      <tr
                        key={org.id}
                        onClick={() => setSelectedOrgId(org.id)}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-secondary-fixed/20 hover:bg-secondary-fixed/30'
                            : 'bg-surface-container-lowest hover:bg-surface-container-low'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded flex items-center justify-center shrink-0 font-bold font-mono text-[11px] ${
                                isSelected
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-primary-container text-on-primary-container'
                              }`}
                            >
                              {org.initials}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-[13px] text-primary font-bold truncate">
                                {org.name}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-variant truncate">
                                {org.type}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-col min-w-0">
                            <span className="text-[12px] text-on-surface font-semibold truncate">
                              {org.contactName}
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-variant truncate">
                              {org.contactEmail}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-primary">
                            <span className="material-symbols-outlined text-[16px] text-secondary">
                              sensors
                            </span>
                            <span className="font-mono text-[12px] font-bold tabular-nums">
                              {org.nodesCount} Nodos
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">{getStatusBadge(org.status)}</td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 font-mono text-[12px] font-semibold text-primary tabular-nums">
                            <span className="material-symbols-outlined material-symbols-filled text-[16px] text-secondary">
                              star
                            </span>
                            {org.csat.toFixed(1)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrgId(org.id);
                            }}
                            className="p-1 text-secondary hover:text-primary rounded hover:bg-surface-container cursor-pointer"
                            title="Inspección de Ficha"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              chevron_right
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOrgs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                        No se encontraron organizaciones con los filtros aplicados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredOrgs.map((org) => {
                const isSelected = selectedOrg?.id === org.id;
                return (
                  <div
                    key={org.id}
                    onClick={() => setSelectedOrgId(org.id)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-secondary-fixed/20 border-secondary'
                        : 'bg-surface-container-low border-outline-variant/20 hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] font-bold text-secondary">
                        {org.code}
                      </span>
                      {getStatusBadge(org.status)}
                    </div>
                    <h4 className="text-[14px] font-bold text-primary">{org.name}</h4>
                    <p className="text-[12px] text-on-surface-variant">{org.contactName}</p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-outline-variant/20 font-mono text-[11px]">
                      <span>{org.nodesCount} Nodos Mesh</span>
                      <span>★ {org.csat.toFixed(1)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="p-3 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-on-surface-variant">
              Mostrando 1 - {filteredOrgs.length} de {43 + organizations.length} registros institucionales
            </span>
            <div className="flex items-center gap-1">
              <span className="px-2.5 py-1 rounded bg-primary text-on-primary font-mono text-[11px] font-bold">
                1
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Inspection Drawer (5 cols) */}
        {selectedOrg && (
          <div className="xl:col-span-5 bg-surface-container-lowest rounded shadow-md overflow-hidden flex flex-col border border-outline-variant/20">
            {/* Ficha Banner Header */}
            <div className="relative bg-primary-container p-4 text-on-primary flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded bg-secondary flex items-center justify-center text-on-secondary shadow-sm shrink-0">
                    <span className="material-symbols-outlined text-[28px]">forest</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[16px] text-surface font-bold">{selectedOrg.name}</h3>
                      <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-mono text-[11px] uppercase font-bold">
                        {selectedOrg.code}
                      </span>
                    </div>
                    <span className="text-[12px] text-primary-fixed-dim">{selectedOrg.type}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="text-primary-fixed-dim hover:text-surface p-1 rounded cursor-pointer"
                  title="Editar Ficha"
                >
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-primary/40 p-2.5 rounded">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container shrink-0">
                    location_on
                  </span>
                  <span className="font-mono text-[11px] text-surface truncate">
                    {selectedOrg.location}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[18px] text-tertiary-fixed shrink-0">
                    hub
                  </span>
                  <span className="font-mono text-[11px] text-surface truncate">
                    {selectedOrg.gatewayLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons Bar */}
            <div className="p-2.5 bg-surface-container-low flex items-center justify-between gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() =>
                  showToast('call', `Marcando extensión ${selectedOrg.contactPhone}...`)
                }
                className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 bg-surface-container-lowest text-primary hover:bg-surface-container rounded shadow-sm text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">call</span>
                Llamar
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast('mail', `Borrador institucional abierto para ${selectedOrg.contactEmail}.`)
                }
                className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 bg-surface-container-lowest text-primary hover:bg-surface-container rounded shadow-sm text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">mail</span>
                Enviar Correo
              </button>
              <button
                type="button"
                onClick={() => navigateToCrm('soporte-postimplementacion')}
                className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 bg-surface-container-lowest text-primary hover:bg-surface-container rounded shadow-sm text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">event</span>
                Agendar Visita
              </button>
              <button
                type="button"
                onClick={() => navigateToCrm('seguimiento-de-incidencias')}
                className="flex items-center justify-center px-2.5 py-1.5 bg-error-container text-on-error-container hover:bg-error hover:text-on-error rounded transition-colors cursor-pointer"
                title="Levantar Incidencia"
              >
                <span className="material-symbols-outlined text-[18px]">emergency</span>
              </button>
            </div>

            {/* Navigation Tabs inside Drawer */}
            <div className="flex items-center bg-surface-container px-2 overflow-x-auto border-b border-outline-variant/20">
              {(
                [
                  { id: 'general', label: 'General' },
                  { id: 'contactos', label: 'Contactos (3)' },
                  { id: 'interacciones', label: `Interacciones (${selectedOrg.recentLogs.length})` },
                  { id: 'incidencias', label: 'Incidencias', badge: orgTickets.length },
                  { id: 'sla', label: 'SLA & Mtto' },
                ] as { id: DrawerTab; label: string; badge?: number }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDrawerTab(tab.id)}
                  className={`px-3 py-2 text-[11px] font-bold whitespace-nowrap flex items-center gap-1 border-b-2 transition-colors cursor-pointer ${
                    drawerTab === tab.id
                      ? 'border-secondary text-primary'
                      : 'border-transparent text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="px-1 bg-error text-on-error rounded font-mono text-[10px]">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content Area */}
            <div className="p-4 flex flex-col gap-4">
              {drawerTab === 'general' && (
                <>
                  {/* Technical Telemetry & Map Card */}
                  <div className="bg-surface-container-low p-3 rounded flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                        Topología de Cobertura LoRa
                      </span>
                      <span className="font-mono text-[11px] text-tertiary-container font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-on-tertiary-container" />
                        Enlace 915 MHz OK
                      </span>
                    </div>
                    <div className="relative h-44 rounded overflow-hidden shadow-sm">
                      <ResilientImage
                        src={DESIGN_ASSETS.ajuscoCoverageMapUrl}
                        alt={`Topología de cobertura LoRa ${selectedOrg.name}`}
                        className="w-full h-full object-cover"
                        fallbackType="terrain"
                      />
                      <div className="absolute inset-0 bg-primary/25 flex flex-col justify-between p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-primary text-on-primary font-mono text-[11px] rounded uppercase tracking-wider">
                            Mesh Hop: {selectedOrg.meshHopsSample} Saltos
                          </span>
                          <span className="px-2 py-0.5 bg-surface-container-lowest/90 text-primary font-mono text-[11px] rounded font-bold tabular-nums">
                            RSSI: {selectedOrg.rssiSample}
                          </span>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => navigateToOps('mapa-de-cobertura')}
                            className="px-3 py-1.5 bg-secondary text-on-secondary hover:bg-primary text-[11px] font-bold rounded shadow inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]">radar</span>
                            Vincular con Mapa LoRa de Emergencias
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Primary Contact & Delegation Card */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                      Contacto Principal &amp; Despacho
                    </span>
                    <div className="p-3 bg-surface-container-low rounded flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold font-mono text-[13px]">
                          {selectedOrg.contactName
                            .split(' ')
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold text-primary">
                            {selectedOrg.contactName}
                          </span>
                          <span className="text-[12px] text-on-surface-variant">
                            {selectedOrg.contactRole}
                          </span>
                          <span className="font-mono text-[11px] text-secondary font-semibold">
                            {selectedOrg.contactPhone}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-surface-container-highest text-primary text-[10px] rounded uppercase font-bold">
                        Titular
                      </span>
                    </div>
                  </div>

                  {/* Maintenance & SLA Status */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 bg-surface-container-low rounded flex flex-col">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                        Última Visita Técnica
                      </span>
                      <span className="text-[12px] text-primary font-bold mt-1">
                        {selectedOrg.lastVisit}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                        Por: {selectedOrg.lastVisitBy}
                      </span>
                    </div>
                    <div className="p-3 bg-surface-container-low rounded flex flex-col">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                        Contrato &amp; SLA
                      </span>
                      <span className="text-[12px] text-tertiary-container font-bold mt-1">
                        {selectedOrg.slaTier}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                        {selectedOrg.slaExpiry}
                      </span>
                    </div>
                  </div>

                  {/* Active Incidents Alert Block */}
                  {selectedOrg.openIncidentCode && (
                    <div className="p-3 bg-amber-50 rounded flex items-start gap-2.5 border border-amber-200">
                      <span className="material-symbols-outlined text-amber-700 text-[22px] shrink-0">
                        notification_important
                      </span>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-bold text-amber-900">
                            Incidencia Abierta: {selectedOrg.openIncidentCode}
                          </span>
                          <span className="font-mono text-[11px] text-amber-800">
                            {selectedOrg.openIncidentPriority}
                          </span>
                        </div>
                        <p className="text-[12px] text-amber-900 mt-0.5">
                          {selectedOrg.openIncidentDesc}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Interaction History Snippet */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                      Registro Reciente
                    </span>
                    <div className="space-y-1.5">
                      {selectedOrg.recentLogs.map((log, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-2 bg-surface-container-low rounded"
                        >
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-secondary">
                              {log.icon}
                            </span>
                            <span className="text-[12px] text-primary font-medium">{log.text}</span>
                          </div>
                          <span className="font-mono text-[11px] text-on-surface-variant">
                            {log.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {drawerTab === 'contactos' && (
                <div className="space-y-2.5">
                  {[
                    {
                      name: selectedOrg.contactName,
                      role: selectedOrg.contactRole,
                      phone: selectedOrg.contactPhone,
                      badge: 'Titular',
                    },
                    {
                      name: 'Cmdte. Héctor Jiménez',
                      role: 'Guardaparque Jefe de Turno',
                      phone: '+52 55 4123 9095 · Radio Ch.2',
                      badge: 'Operativo',
                    },
                    {
                      name: 'Lic. Lucía Méndez',
                      role: 'Enlace Administrativo & Facturación',
                      phone: '+52 55 4123 9001',
                      badge: 'Admin',
                    },
                  ].map((c) => (
                    <div
                      key={c.name}
                      className="p-3 bg-surface-container-low rounded flex items-center justify-between"
                    >
                      <div>
                        <p className="text-[13px] font-bold text-primary">{c.name}</p>
                        <p className="text-[12px] text-on-surface-variant">{c.role}</p>
                        <p className="font-mono text-[11px] text-secondary mt-0.5">{c.phone}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-surface-container-highest text-primary rounded text-[10px] font-bold uppercase">
                        {c.badge}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'interacciones' && (
                <div className="space-y-2">
                  {selectedOrg.recentLogs.map((l, i) => (
                    <div
                      key={i}
                      className="p-3 bg-surface-container-low rounded flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-secondary text-[18px]">
                          {l.icon}
                        </span>
                        <span className="text-[12px] font-medium text-primary">{l.text}</span>
                      </div>
                      <span className="font-mono text-[11px] text-on-surface-variant">{l.date}</span>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'incidencias' && (
                <div className="space-y-2">
                  {orgTickets.length > 0 ? (
                    orgTickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-3 bg-surface-container-low rounded flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-mono text-[11px] font-bold text-secondary">
                            {t.id} · {t.status}
                          </span>
                          <p className="text-[12px] font-semibold text-primary">{t.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateToCrm('seguimiento-de-incidencias')}
                          className="px-2.5 py-1 bg-secondary text-on-secondary rounded text-[11px] font-semibold shrink-0 cursor-pointer"
                        >
                          Abrir
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-[12px] text-on-surface-variant py-4 text-center">
                      Sin incidencias de servicio abiertas para esta organización.
                    </p>
                  )}
                </div>
              )}

              {drawerTab === 'sla' && (
                <div className="space-y-3">
                  <div className="p-3 bg-surface-container-low rounded">
                    <span className="text-[11px] font-bold uppercase text-on-surface-variant">
                      Nivel de Acuerdo de Servicio (SLA)
                    </span>
                    <p className="text-[15px] font-bold text-tertiary-container mt-1">
                      {selectedOrg.slaTier}
                    </p>
                    <p className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                      {selectedOrg.slaExpiry} · Responsable: {selectedOrg.accountOwner}
                    </p>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded">
                    <span className="text-[11px] font-bold uppercase text-on-surface-variant">
                      Última Visita Preventiva
                    </span>
                    <p className="text-[13px] font-bold text-primary mt-1">
                      {selectedOrg.lastVisit}
                    </p>
                    <p className="text-[12px] text-on-surface-variant">
                      Ejecutada por {selectedOrg.lastVisitBy}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-3.5 bg-surface-container-low flex items-center justify-between gap-2 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={openEditModal}
                className="px-4 py-2 bg-surface-container-lowest hover:bg-surface-container text-primary text-[12px] font-semibold rounded shadow-sm transition-colors cursor-pointer"
              >
                Editar Ficha
              </button>
              <button
                type="button"
                onClick={() => setFullSheetOpen(true)}
                className="px-4 py-2 bg-secondary hover:bg-primary-container text-on-secondary text-[12px] font-semibold rounded shadow-sm transition-colors cursor-pointer"
              >
                Ver Ficha Completa
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Registrar Nueva Organización */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateOrg}
            className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[24px] text-secondary-container">
                  add_business
                </span>
                <h3 className="text-[16px] font-bold">Alta de Nueva Organización / Entidad</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              <p className="text-[13px] text-on-surface-variant">
                Complete los datos institucionales para dar de alta a la entidad en el CRM y habilitar el aprovisionamiento de IDs en la red LoRa.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Nombre de la Organización *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Reserva Natural Cañada Honda"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Tipo de Entidad
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ClientOrganization['type'])}
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  >
                    <option value="Parque Natural (Público)">Parque Natural (Público)</option>
                    <option value="Reserva Ecológica">Reserva Ecológica</option>
                    <option value="Zona Costera / Playa">Zona Costera / Playa</option>
                    <option value="Empresa Privada / Recreación">Empresa Privada / Recreación</option>
                    <option value="Institución Pública">Institución Pública</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Nombre de Contacto Titular
                  </label>
                  <input
                    type="text"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    placeholder="Ej. Mtra. Claudia Solís"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Puesto / Cargo
                  </label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Ej. Jefa de Guardaparques"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Correo Electrónico Oficial
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="contacto@reserva.org"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Teléfono / Radio Central
                  </label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+52 55 4123 9000"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Ubicación Geográfica y Accesos
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Carretera, Coordenadas GPS del centro de mando o portal de acceso principal"
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Nodos LoRa Proyectados
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newNodes}
                    onChange={(e) => setNewNodes(e.target.value)}
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px] font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-on-surface-variant">
                    Responsable de Cuenta Asignado
                  </label>
                  <select
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="px-3 py-2 bg-surface-container-low rounded text-[13px]"
                  >
                    <option>Lic. Roberto Sánchez</option>
                    <option>Ing. Valeria Morales</option>
                    <option>Tec. Mateo Delgado</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-4 bg-surface-container-low flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-surface-container-lowest text-primary hover:bg-surface-container text-[12px] font-semibold rounded shadow-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-secondary hover:bg-primary-container text-on-secondary text-[12px] font-semibold rounded shadow-sm cursor-pointer"
              >
                Registrar e Iniciar Configuración
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Editar Ficha */}
      {editModalOpen && selectedOrg && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-[15px] font-bold">Editar Ficha: {selectedOrg.name}</h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Estado Operativo
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ClientOrganization['status'])}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                >
                  <option value="Activo">Activo</option>
                  <option value="En Implementación">En Implementación</option>
                  <option value="Seguimiento Pend.">Seguimiento Pend.</option>
                  <option value="Pausado">Pausado</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Nivel SLA Contratado
                </label>
                <input
                  type="text"
                  value={editSla}
                  onChange={(e) => setEditSla(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-on-surface-variant block mb-1">
                  Ubicación / Sector
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full p-2 bg-surface-container-low rounded text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Ver Ficha Completa */}
      {fullSheetOpen && selectedOrg && (
        <div className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-xl w-full overflow-hidden">
            <div className="p-4 bg-primary text-on-primary flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] text-secondary-fixed">
                  EXPEDIENTE INSTITUCIONAL {selectedOrg.code}
                </span>
                <h3 className="text-[16px] font-bold">{selectedOrg.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setFullSheetOpen(false)}
                className="text-primary-fixed-dim hover:text-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-3 text-[13px]">
              <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-3 rounded">
                <div>
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase block">
                    Titular
                  </span>
                  <strong className="text-primary">{selectedOrg.contactName}</strong>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase block">
                    Correo
                  </span>
                  <span className="font-mono text-[12px]">{selectedOrg.contactEmail}</span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase block">
                    Topología LoRa
                  </span>
                  <span className="font-mono text-[12px]">
                    {selectedOrg.gatewayLabel} ({selectedOrg.rssiSample})
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-on-surface-variant uppercase block">
                    SLA &amp; Vigencia
                  </span>
                  <span className="font-semibold text-tertiary-container">
                    {selectedOrg.slaTier} ({selectedOrg.slaExpiry})
                  </span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="px-4 py-2 rounded bg-surface-container text-[12px] font-semibold"
                >
                  Imprimir Ficha
                </button>
                <button
                  type="button"
                  onClick={() => setFullSheetOpen(false)}
                  className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
