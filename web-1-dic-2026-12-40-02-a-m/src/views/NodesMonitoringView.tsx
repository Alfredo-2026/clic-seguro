import React, { useMemo, useState } from 'react';
import { ASSET_IMAGES } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';
import { exportNodesCsv } from '../utils/exportCsv';

type FilterTab =
  | 'all'
  | 'activos'
  | 'bateria-baja'
  | 'sin-comunicacion'
  | 'repetidores'
  | 'emisores';

type SortOption = 'last-seen' | 'battery-asc' | 'battery-desc' | 'rssi' | 'id';

export const NodesMonitoringView: React.FC = () => {
  const {
    nodes,
    incident,
    openNodeDrawer,
    pingNode,
    pingAllNodes,
    setRssiModalOpen,
    showToast,
  } = useControlCenter();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('last-seen');
  const [page, setPage] = useState(1);
  const [enclosureErr, setEnclosureErr] = useState(false);
  const [parkErr, setParkErr] = useState(false);

  const pageSize = 6;

  const counts = useMemo(() => {
    return {
      total: nodes.length,
      activos: nodes.filter(
        (n) => n.status === 'activos' || n.status === 'sos'
      ).length,
      bateriaBaja: nodes.filter((n) => n.status === 'bateria-baja').length,
      sinCom: nodes.filter((n) => n.status === 'sin-comunicacion').length,
      repetidores: nodes.filter((n) => n.type === 'repetidores').length,
      emisores: nodes.filter((n) => n.type === 'emisores').length,
      pruebas: nodes.filter((n) => n.status === 'pruebas').length,
    };
  }, [nodes]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = nodes.filter((node) => {
      const matchesFilter =
        activeFilter === 'all'
          ? true
          : activeFilter === 'activos'
          ? node.status === 'activos' || node.status === 'sos'
          : activeFilter === 'bateria-baja'
          ? node.status === 'bateria-baja' || node.batteryPct <= 20
          : activeFilter === 'sin-comunicacion'
          ? node.status === 'sin-comunicacion'
          : activeFilter === 'repetidores'
          ? node.type === 'repetidores'
          : node.type === 'emisores';

      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        node.id.toLowerCase().includes(q) ||
        node.name.toLowerCase().includes(q) ||
        node.sector.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    if (sortBy === 'battery-asc') {
      sorted.sort((a, b) => a.batteryPct - b.batteryPct);
    } else if (sortBy === 'battery-desc') {
      sorted.sort((a, b) => b.batteryPct - a.batteryPct);
    } else if (sortBy === 'rssi') {
      sorted.sort((a, b) => b.rssiDbm - a.rssiDbm);
    } else if (sortBy === 'id') {
      sorted.sort((a, b) => a.id.localeCompare(b.id));
    }
    return sorted;
  }, [activeFilter, nodes, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredAndSorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const sosNode = nodes.find((n) => n.status === 'sos') || nodes[0];

  return (
    <div className="flex flex-col w-full">
      {/* Top Incident Alert Ribbon */}
      {!incident.closed && (
        <div className="w-full bg-error px-6 py-2.5 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined material-symbols-filled text-on-error animate-pulse text-lg shrink-0">
              warning
            </span>
            <div className="flex items-center gap-1.5 text-on-error text-xs font-semibold truncate">
              <span className="font-bold uppercase tracking-wider shrink-0">
                EVENTO CRÍTICO EN CURSO:
              </span>
              <span className="truncate">
                Nodo {sosNode.id} [{sosNode.name}] emitió alerta de emergencia
                SOS. Protocolo Alfa-1 activo.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openNodeDrawer(sosNode.id)}
            className="px-3 py-1 bg-surface text-error rounded-lg text-[11px] uppercase font-bold hover:bg-surface-container transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            Inspeccionar {sosNode.id}
          </button>
        </div>
      )}

      <div className="p-6 flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-on-surface-variant text-[11px] font-bold uppercase tracking-wider">
              <span>Red LoRaWAN Semtech SX1262</span>
              <span>•</span>
              <span className="text-on-tertiary-container font-bold">
                Frecuencia 915.00 MHz AU915
              </span>
            </div>
            <h1 className="font-display text-2xl text-primary tracking-tight font-bold">
              Supervisión y Telemetría de Nodos LoRa
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRssiModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container rounded-lg text-on-surface hover:bg-surface-container-high transition-colors text-xs font-semibold shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base text-secondary">
                tune
              </span>
              <span>Umbrales RSSI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportNodesCsv(filteredAndSorted);
                showToast(
                  `Estado de ${filteredAndSorted.length} nodos exportado a CSV`,
                  'file_download',
                  'success'
                );
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container rounded-lg text-on-surface hover:bg-surface-container-high transition-colors text-xs font-semibold shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base text-secondary">
                file_download
              </span>
              <span>Exportar Estado (CSV)</span>
            </button>
            <button
              type="button"
              onClick={pingAllNodes}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-semibold shadow-md hover:bg-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">sensors</span>
              <span>Ping General Red</span>
            </button>
          </div>
        </div>

        {/* 5-Card Health Metrics Bento Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                Nodos Totales
              </span>
              <span className="material-symbols-outlined text-secondary text-xl">
                hub
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-bold text-primary">
                {counts.total}
              </span>
              <span className="text-[11px] text-on-surface-variant font-semibold">
                dispositivos
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-on-surface-variant">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              <span>100% inventariados</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                Estado Óptimo
              </span>
              <span className="material-symbols-outlined text-on-tertiary-container text-xl">
                verified
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-bold text-on-tertiary-container">
                {counts.activos}
              </span>
              <span className="text-[11px] text-on-surface-variant font-semibold">
                / {counts.total} nodos
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-on-tertiary-container font-semibold">
              <span className="material-symbols-outlined text-xs">
                check_circle
              </span>
              <span>85.7% en línea directa</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                Alerta Preventiva
              </span>
              <span className="material-symbols-outlined text-secondary text-xl">
                battery_alert
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-bold text-secondary">
                {counts.bateriaBaja}
              </span>
              <span className="text-[11px] text-on-surface-variant font-semibold">
                batería &lt; 20%
              </span>
            </div>
            <div className="mt-1 text-xs text-on-surface-variant truncate">
              CS-003, CS-019 en recambio
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                Crítico Desconectado
              </span>
              <span className="material-symbols-outlined text-error text-xl">
                signal_wifi_off
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-bold text-error">
                {counts.sinCom}
              </span>
              <span className="text-[11px] text-on-surface-variant font-semibold">
                sin señal
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-error font-semibold">
              <span className="material-symbols-outlined text-xs">schedule</span>
              <span>CS-004: &gt; 2h sin heartbeat</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                En Pruebas / Lab
              </span>
              <span className="material-symbols-outlined text-on-surface-variant text-xl">
                science
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-bold text-on-surface">
                {counts.pruebas}
              </span>
              <span className="text-[11px] text-on-surface-variant font-semibold">
                banco de pruebas
              </span>
            </div>
            <div className="mt-1 text-xs text-on-surface-variant">
              CS-028 (Firmware v2.0-RC)
            </div>
          </div>
        </div>

        {/* Search & Quick Filters Toolbar */}
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-surface-container-lowest p-4 rounded-xl shadow-sm">
          <div className="relative w-full xl:w-80 flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-base text-on-surface-variant">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por ID (CS-002) o ubicación..."
              className="w-full pl-9 pr-4 py-2 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant rounded-lg text-sm focus:outline-2 focus:outline-secondary transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 select-none">
            {(
              [
                ['all', `Todos (${counts.total})`],
                ['activos', `Activos (${counts.activos})`],
                ['bateria-baja', `Batería Baja (${counts.bateriaBaja})`],
                ['sin-comunicacion', `Sin Comunicación (${counts.sinCom})`],
                ['repetidores', `Repetidores (${counts.repetidores})`],
                ['emisores', `Botones Emisores (${counts.emisores})`],
              ] as Array<[FilterTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveFilter(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors whitespace-nowrap cursor-pointer ${
                  activeFilter === key
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-on-surface-variant uppercase font-bold">
              Ordenar:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-surface-container-low text-on-surface text-xs font-semibold py-2 px-3 rounded-lg focus:outline-2 focus:outline-secondary cursor-pointer"
            >
              <option value="last-seen">Última comunicación</option>
              <option value="battery-asc">Batería (Menor a Mayor)</option>
              <option value="battery-desc">Batería (Mayor a Menor)</option>
              <option value="rssi">Intensidad RSSI</option>
              <option value="id">Identificador ID</option>
            </select>
          </div>
        </div>

        {/* Main Telemetry Data Table */}
        <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-[11px] font-bold uppercase tracking-wider select-none">
                  <th className="py-3.5 px-4" scope="col">
                    ID Nodo
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    Ubicación / Georreferencia
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    Tipo
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    Estado Operativo
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    Nivel Batería
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    RSSI / Calidad
                  </th>
                  <th className="py-3.5 px-4" scope="col">
                    Último Heartbeat
                  </th>
                  <th className="py-3.5 px-4 text-right" scope="col">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container text-sm text-on-surface">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <p className="text-sm font-semibold text-on-surface">
                        No se encontraron nodos para el filtro seleccionado.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setActiveFilter('all');
                        }}
                        className="mt-2 px-4 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold cursor-pointer"
                      >
                        Restablecer filtros
                      </button>
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((node) => {
                    const isSos = node.status === 'sos';
                    const isOffline = node.status === 'sin-comunicacion';
                    const isLowBat = node.status === 'bateria-baja';
                    const isTest = node.status === 'pruebas';

                    const barsFilled = isOffline
                      ? 0
                      : node.rssiDbm >= -75
                      ? 4
                      : node.rssiDbm >= -90
                      ? 3
                      : 2;

                    return (
                      <tr
                        key={node.id}
                        className={`transition-colors ${
                          isSos
                            ? 'bg-error-container/20 hover:bg-error-container/35'
                            : 'hover:bg-surface-container/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 font-mono ${
                                isSos
                                  ? 'bg-error text-on-error shadow-sm'
                                  : 'bg-surface-container-high text-primary'
                              }`}
                            >
                              {isSos && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                              )}
                              {node.id}
                            </span>
                            <span className="text-xs text-on-surface-variant">
                              {node.hardware}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-on-surface">
                              {node.name}
                            </span>
                            <span className="text-xs text-on-surface-variant flex items-center gap-1 tabular-nums">
                              <span className="material-symbols-outlined text-xs text-secondary">
                                location_on
                              </span>
                              {node.coordinates} • {node.sector}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold ${
                              node.type === 'emisores'
                                ? 'bg-secondary-fixed text-on-secondary-fixed'
                                : 'bg-surface-variant text-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-sm">
                              {node.type === 'emisores'
                                ? 'touch_app'
                                : 'router'}
                            </span>
                            {node.roleLabel}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isSos ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error text-on-error text-xs font-bold shadow-sm animate-pulse">
                              <span className="material-symbols-outlined text-sm">
                                emergency
                              </span>
                              Alerta SOS Activa
                            </span>
                          ) : isLowBat ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
                              <span className="material-symbols-outlined text-sm">
                                battery_alert
                              </span>
                              Batería Preventiva
                            </span>
                          ) : isOffline ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant text-xs font-semibold">
                              <span className="material-symbols-outlined text-sm">
                                cloud_off
                              </span>
                              Sin Conexión
                            </span>
                          ) : isTest ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-semibold">
                              <span className="material-symbols-outlined text-sm">
                                science
                              </span>
                              Banco Pruebas
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container text-tertiary-fixed text-xs font-semibold">
                              <span className="material-symbols-outlined text-sm">
                                check_circle
                              </span>
                              Activo - Normal
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 w-28 tabular-nums">
                            <div
                              className={`flex items-center justify-between text-[11px] font-bold ${
                                isLowBat
                                  ? 'text-secondary'
                                  : isOffline
                                  ? 'text-on-surface-variant'
                                  : 'text-on-surface'
                              }`}
                            >
                              <span>
                                {isOffline ? 'N/D' : `${node.batteryPct}%`}
                              </span>
                              <span className="text-on-surface-variant font-normal font-mono">
                                {isOffline ? '-- V' : `${node.voltageV}V`}
                              </span>
                            </div>
                            <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full ${
                                  isOffline
                                    ? 'bg-outline-variant'
                                    : node.type === 'repetidores'
                                    ? 'bg-on-tertiary-container'
                                    : 'bg-secondary'
                                }`}
                                style={{ width: `${node.batteryPct}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 tabular-nums">
                            <div className="flex items-end gap-0.5 h-4">
                              {[1, 2, 3, 4].map((bar) => (
                                <span
                                  key={bar}
                                  style={{ height: `${bar * 4}px` }}
                                  className={`w-1 rounded-xs ${
                                    bar <= barsFilled
                                      ? barsFilled === 4
                                        ? 'bg-on-tertiary-container'
                                        : 'bg-secondary'
                                      : 'bg-outline-variant'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-on-surface font-mono">
                                {isOffline
                                  ? 'Sin Señal'
                                  : `${node.rssiDbm} dBm`}
                              </span>
                              <span className="text-[11px] text-on-surface-variant">
                                {node.linkQualityLabel}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          <div className="flex flex-col">
                            <span
                              className={`text-xs font-semibold ${
                                isSos || isOffline
                                  ? 'text-error'
                                  : 'text-on-surface'
                              }`}
                            >
                              {node.lastSeenRelative}
                            </span>
                            <span className="text-[11px] text-on-surface-variant font-mono">
                              {node.lastSeenTime}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openNodeDrawer(node.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                isSos
                                  ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
                                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                              }`}
                            >
                              Ver Detalle
                            </button>
                            <button
                              type="button"
                              onClick={() => pingNode(node.id)}
                              title={
                                isOffline
                                  ? 'Forzar reintento de conexión'
                                  : 'Enviar Ping LoRa'
                              }
                              className="p-1.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-lg transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-base">
                                {isOffline ? 'replay' : 'radar'}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-on-surface-variant tabular-nums">
              Mostrando{' '}
              <strong className="text-on-surface">
                {filteredAndSorted.length === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}{' '}
                -{' '}
                {Math.min(currentPage * pageSize, filteredAndSorted.length)}
              </strong>{' '}
              de{' '}
              <strong className="text-on-surface">
                {filteredAndSorted.length}
              </strong>{' '}
              dispositivos
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 bg-surface rounded text-on-surface hover:bg-surface-container text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                Anterior
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded text-xs font-bold tabular-nums cursor-pointer ${
                      pageNum === currentPage
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 bg-surface rounded text-on-surface hover:bg-surface-container text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>

        {/* Deployment Context Visual Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                  Hardware Estándar
                </span>
                <span className="px-2 py-0.5 bg-surface-container text-[11px] font-semibold rounded text-primary">
                  IP67 Waterproof
                </span>
              </div>
              <h2 className="font-display text-base font-semibold text-primary">
                Caja Estanca ESP32 + LoRa 915MHz
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Gabinete de policarbonato sellado con pulsador industrial,
                antena helicoidal omnidireccional 3dBi y panel fotovoltaico 5W
                con batería LiFePO4.
              </p>
            </div>
            <div className="mt-4 h-36 w-full rounded-lg overflow-hidden relative bg-surface-container">
              {!enclosureErr && (
                <img
                  src={ASSET_IMAGES.loraEnclosure}
                  alt="Caja Estanca ESP32 y LoRa instalada en poste de sendero"
                  referrerPolicy="no-referrer"
                  onError={() => setEnclosureErr(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/75 via-transparent to-transparent flex items-end p-2.5">
                <span className="text-[11px] font-bold text-on-primary">
                  Montaje Típico en Poste de Sendero
                </span>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                  Topología Mesh Activa
                </span>
                <span className="px-2 py-0.5 bg-tertiary-container text-[11px] rounded text-tertiary-fixed font-bold">
                  Salud 98.2%
                </span>
              </div>
              <h2 className="font-display text-base font-semibold text-primary">
                Rutas de Reenvío Automático
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Algoritmo de enrutamiento dinámico LoRaMesh. Los nodos
                periféricos transmiten hasta 12 km en línea visual hacia los
                repetidores en cumbre.
              </p>
            </div>
            <div className="mt-4 h-36 w-full bg-surface-container-low rounded-lg p-2 flex items-center justify-center">
              <svg className="w-full h-full" fill="none" viewBox="0 0 280 110">
                <line
                  stroke="#8ad5fe"
                  strokeDasharray="3 3"
                  strokeWidth="2"
                  x1="40"
                  x2="110"
                  y1="55"
                  y2="30"
                />
                <line
                  stroke="#8ad5fe"
                  strokeWidth="2"
                  x1="40"
                  x2="110"
                  y1="55"
                  y2="80"
                />
                <line
                  stroke="#36a36f"
                  strokeWidth="2"
                  x1="110"
                  x2="190"
                  y1="30"
                  y2="45"
                />
                <line
                  stroke="#36a36f"
                  strokeWidth="2"
                  x1="110"
                  x2="190"
                  y1="80"
                  y2="45"
                />
                <line
                  stroke="#142b45"
                  strokeWidth="3"
                  x1="190"
                  x2="250"
                  y1="45"
                  y2="55"
                />
                <circle cx="40" cy="55" fill="#006688" r="9" />
                <text
                  fill="#ffffff"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  x="40"
                  y="58"
                >
                  CS03
                </text>
                <circle cx="110" cy="30" fill="#142b45" r="8" />
                <text
                  fill="#ffffff"
                  fontSize="7"
                  textAnchor="middle"
                  x="110"
                  y="33"
                >
                  CS02
                </text>
                <circle cx="110" cy="80" fill="#142b45" r="8" />
                <text
                  fill="#ffffff"
                  fontSize="7"
                  textAnchor="middle"
                  x="110"
                  y="83"
                >
                  CS08
                </text>
                <circle cx="190" cy="45" fill="#00311c" r="10" />
                <circle
                  className="animate-spin"
                  cx="190"
                  cy="45"
                  r="14"
                  stroke="#36a36f"
                  strokeDasharray="2 2"
                  strokeWidth="1.5"
                  style={{
                    transformOrigin: '190px 45px',
                    animationDuration: '8s',
                  }}
                />
                <text
                  fill="#8ef8bc"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  x="190"
                  y="48"
                >
                  CS05
                </text>
                <rect fill="#00162e" height="26" rx="4" width="28" x="235" y="42" />
                <text
                  fill="#ffffff"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  x="249"
                  y="58"
                >
                  HUB
                </text>
              </svg>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex flex-col justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-on-surface-variant uppercase font-bold">
                  Relieve y Geografía
                </span>
                <span className="px-2 py-0.5 bg-surface-container text-[11px] font-semibold rounded text-primary">
                  Parque Nacional
                </span>
              </div>
              <h2 className="font-display text-base font-semibold text-primary">
                Zona de Despliegue Cordillerano
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Superficie de monitoreo de 18,500 hectáreas con quebradas
                boscosas y cañones que dificultan la señal celular tradicional.
              </p>
            </div>
            <div className="mt-4 h-36 w-full rounded-lg overflow-hidden relative bg-surface-container">
              {!parkErr && (
                <img
                  src={ASSET_IMAGES.conguillioPark}
                  alt="Sector Parque Nacional Conguillío"
                  referrerPolicy="no-referrer"
                  onError={() => setParkErr(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-primary/35 flex items-center justify-center p-2 text-center">
                <div className="bg-surface/90 px-3 py-1.5 rounded-lg shadow-sm">
                  <span className="text-xs font-bold text-primary flex items-center gap-1">
                    <span className="material-symbols-outlined text-base text-secondary">
                      terrain
                    </span>
                    Sector Parque Nacional Conguillío
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
