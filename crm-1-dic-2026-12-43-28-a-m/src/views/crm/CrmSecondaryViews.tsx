import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const ContactosUsuariosView: React.FC = () => {
  const { organizations, showToast } = useApp();
  const [query, setQuery] = useState('');

  const filtered = organizations.filter(
    (o) =>
      o.contactName.toLowerCase().includes(query.toLowerCase()) ||
      o.name.toLowerCase().includes(query.toLowerCase()) ||
      o.contactRole.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <span className="font-mono text-[11px] uppercase text-secondary font-bold">
            Entidades y Contactos CRM
          </span>
          <h2 className="text-[22px] font-bold text-primary">
            Directorio de Contactos Clave y Usuarios Mesh
          </h2>
          <p className="text-[13px] text-on-surface-variant">
            Administradores institucionales, guardaparques titulares y enlaces operativos autorizados.
          </p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar contacto o cargo..."
          className="px-3.5 py-2 bg-surface-container-low rounded text-[13px] w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-secondary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((o) => (
          <div
            key={o.id}
            className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col justify-between gap-3 border border-outline-variant/15"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-mono font-bold text-[14px] shrink-0">
                {o.initials}
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold text-primary truncate">{o.contactName}</h3>
                <p className="text-[12px] text-on-surface-variant">{o.contactRole}</p>
                <p className="text-[12px] font-semibold text-secondary mt-1 truncate">{o.name}</p>
              </div>
            </div>
            <div className="bg-surface-container-low p-3 rounded font-mono text-[11px] space-y-1 text-on-surface">
              <div className="truncate">{o.contactEmail}</div>
              <div>{o.contactPhone}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => showToast('call', `Llamando a ${o.contactName} (${o.contactPhone})`)}
                className="flex-1 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-primary text-[12px] font-semibold cursor-pointer"
              >
                Llamar
              </button>
              <button
                type="button"
                onClick={() => showToast('mail', `Mensaje preparado para ${o.contactEmail}`)}
                className="flex-1 py-1.5 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
              >
                Contactar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SolicitudesAtencionView: React.FC = () => {
  const { navigateToCrm, showToast } = useApp();
  const [requests, setRequests] = useState([
    {
      id: 'SOL-2025-041',
      org: 'Parque Natural Sierra Verde',
      type: 'Ampliación de Malla (+4 Botones SOS)',
      owner: 'Lic. Roberto Sánchez',
      status: 'En Revisión Técnica',
    },
    {
      id: 'SOL-2025-040',
      org: 'Reserva Ecológica Los Pinos',
      type: 'Capacitación Guardaparques Turno Nocturno',
      owner: 'Ing. Valeria Morales',
      status: 'Asignada',
    },
    {
      id: 'SOL-2025-039',
      org: 'Administración Playa Azul',
      type: 'Auditoría RF Zona Acantilado Sur',
      owner: 'Tec. Mateo Delgado',
      status: 'En Revisión Técnica',
    },
  ]);

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <h2 className="text-[22px] font-bold text-primary">
            Cola de Solicitudes y Atención Administrativa
          </h2>
          <p className="text-[13px] text-on-surface-variant">
            Requerimientos de ampliación LoRa, capacitaciones e integraciones institucionales.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateToCrm('seguimiento-de-incidencias')}
          className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
        >
          Ir a Incidencias Técnicas
        </button>
      </div>

      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-outline-variant/15"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-secondary">{r.id}</span>
                <span className="px-2 py-0.5 rounded bg-secondary-fixed/40 text-on-secondary-fixed-variant text-[10px] font-bold uppercase">
                  {r.status}
                </span>
              </div>
              <h3 className="text-[15px] font-bold text-primary mt-0.5">{r.type}</h3>
              <p className="text-[12px] text-on-surface-variant">
                {r.org} · Responsable: {r.owner}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRequests((prev) =>
                  prev.map((item) => (item.id === r.id ? { ...item, status: 'Aprobada' } : item))
                );
                showToast('task_alt', `Solicitud ${r.id} aprobada para ejecución.`);
              }}
              className="px-3.5 py-2 rounded bg-primary text-on-primary text-[12px] font-semibold cursor-pointer shrink-0"
            >
              {r.status === 'Aprobada' ? 'Aprobada ✓' : 'Aprobar Solicitud'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ComunicacionesHistorialView: React.FC = () => {
  const { organizations, showToast } = useApp();
  const [note, setNote] = useState('');
  const [targetOrg, setTargetOrg] = useState(organizations[0]?.name ?? 'Parque Natural Sierra Verde');
  const [entries, setEntries] = useState([
    {
      time: 'Hoy 11:42',
      org: 'Parque Natural Sierra Verde',
      channel: 'Llamada',
      detail: 'Visita de soporte preventivo programada con María Fernanda López.',
    },
    {
      time: 'Ayer 16:15',
      org: 'Reserva Ecológica Los Pinos',
      channel: 'Reunión Presencial',
      detail: 'Aprobación de ampliación de cobertura con 3 repetidores solares.',
    },
    {
      time: '24 Mar 09:30',
      org: 'Administración Playa Azul',
      channel: 'Correo Electrónico',
      detail: 'Coordinación de reemplazo de batería en nodo CS-003.',
    },
  ]);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setEntries((prev) => [
      { time: 'Ahora', org: targetOrg, channel: 'Bitácora CRM', detail: note.trim() },
      ...prev,
    ]);
    setNote('');
    showToast('forum', `Comunicación registrada para ${targetOrg}.`);
  };

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/15">
        <h2 className="text-[22px] font-bold text-primary">
          Comunicaciones e Historial de Interacciones
        </h2>
        <p className="text-[13px] text-on-surface-variant">
          Registro unificado de llamadas, minutas y comunicaciones enviadas a organizaciones.
        </p>
      </div>

      <form
        onSubmit={handleAddEntry}
        className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col sm:flex-row gap-3 border border-outline-variant/15"
      >
        <select
          value={targetOrg}
          onChange={(e) => setTargetOrg(e.target.value)}
          className="px-3 py-2 bg-surface-container-low rounded text-[12px] font-semibold"
        >
          {organizations.map((o) => (
            <option key={o.id} value={o.name}>
              {o.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Registrar nueva minuta de llamada o correo..."
          className="flex-1 px-3 py-2 bg-surface-container-low rounded text-[13px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-secondary text-on-secondary rounded text-[12px] font-semibold cursor-pointer"
        >
          Guardar Registro
        </button>
      </form>

      <div className="space-y-2.5">
        {entries.map((entry, idx) => (
          <div
            key={idx}
            className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-outline-variant/15"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-bold text-primary">{entry.org}</span>
                <span className="px-2 py-0.5 rounded bg-surface-container text-[11px] font-mono">
                  {entry.channel}
                </span>
              </div>
              <p className="text-[13px] text-on-surface mt-0.5">{entry.detail}</p>
            </div>
            <span className="font-mono text-[11px] text-on-surface-variant">{entry.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FidelizacionContinuidadView: React.FC = () => {
  const { organizations, showToast } = useApp();

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <h2 className="text-[22px] font-bold text-primary">
            Fidelización, Renovación SLA y Continuidad Operativa
          </h2>
          <p className="text-[13px] text-on-surface-variant">
            Vigencia de contratos institucionales, tasa de retención del 98.2% y alertas proactivas.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-mono text-[12px] font-bold">
          Retención Anual: 98.2%
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {organizations.map((o) => (
          <div
            key={o.id}
            className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex items-center justify-between gap-3 border border-outline-variant/15"
          >
            <div>
              <h3 className="text-[15px] font-bold text-primary">{o.name}</h3>
              <p className="text-[12px] text-tertiary-container font-semibold">{o.slaTier}</p>
              <p className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                {o.slaExpiry} · CSAT {o.csat.toFixed(1)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast('loyalty', `Plan de renovación y fidelización enviado a ${o.name}.`)
              }
              className="px-3 py-1.5 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer shrink-0"
            >
              Gestionar Renovación
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReportesAnalisisCrmView: React.FC = () => {
  const { organizations, tickets, feedbacks, downloadCsv } = useApp();

  return (
    <div className="flex flex-col w-full space-y-5">
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/15">
        <div>
          <h2 className="text-[22px] font-bold text-primary">
            Reportes Ejecutivos y Análisis CRM
          </h2>
          <p className="text-[13px] text-on-surface-variant">
            Exportación consolidada de organizaciones, tickets de soporte y calidad de servicio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded bg-surface-container text-primary text-[12px] font-semibold cursor-pointer"
          >
            Imprimir Informe
          </button>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'reporte_ejecutivo_crm_clic_seguro.csv',
                ['Métrica', 'Valor'],
                [
                  ['Organizaciones Activas', 33 + organizations.length],
                  ['Tickets de Servicio Registrados', tickets.length],
                  ['Evaluaciones Recientes', feedbacks.length],
                  ['Índice CSAT Global', '4.8 / 5.0'],
                  ['NPS Institucional', '+74'],
                  ['Continuidad LoRa', '98.2%'],
                ]
              )
            }
            className="px-4 py-2 rounded bg-secondary text-on-secondary text-[12px] font-semibold cursor-pointer"
          >
            Descargar CSV Consolidado
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/15">
          <span className="text-[11px] font-bold uppercase text-on-surface-variant">
            Cumplimiento SLA Soporte
          </span>
          <div className="text-[32px] font-bold text-primary mt-1 tabular-nums">98.2%</div>
          <p className="text-[12px] text-on-tertiary-container mt-1">
            Meta institucional &gt; 95.0%
          </p>
        </div>
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/15">
          <span className="text-[11px] font-bold uppercase text-on-surface-variant">
            Tiempo Medio de Cierre
          </span>
          <div className="text-[32px] font-bold text-primary mt-1 tabular-nums">3.4 hrs</div>
          <p className="text-[12px] text-secondary mt-1">Reducción de 18% vs trimestre previo</p>
        </div>
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/15">
          <span className="text-[11px] font-bold uppercase text-on-surface-variant">
            Cobertura Hardware LoRa
          </span>
          <div className="text-[32px] font-bold text-primary mt-1 tabular-nums">
            {270 + organizations.reduce((acc, o) => acc + o.nodesCount, 0)} Nodos
          </div>
          <p className="text-[12px] text-on-surface-variant mt-1">
            Operatividad global 99.4% en malla
          </p>
        </div>
      </div>
    </div>
  );
};
