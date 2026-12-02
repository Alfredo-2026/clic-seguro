import React, { useMemo, useState } from 'react';
import { ASSET_IMAGES } from '../data/networkSeed';
import { useControlCenter } from '../context/ControlCenterContext';

type MapLayerMode = 'topografica' | 'satelital' | 'senderos';

export const CoverageMapView: React.FC = () => {
  const {
    nodes,
    incident,
    selectedMapNodeId,
    setSelectedMapNodeId,
    setActiveRoute,
    testAcousticSiren,
    transmitVhfPosition,
    showToast,
  } = useControlCenter();

  const [searchTerm, setSearchTerm] = useState('CS-002');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [layerMode, setLayerMode] = useState<MapLayerMode>('topografica');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const [filters, setFilters] = useState({
    activos: true,
    bateriaBaja: true,
    criticos: true,
    repetidores: true,
    puestosControl: true,
  });

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedMapNodeId) || nodes[0],
    [nodes, selectedMapNodeId]
  );

  const visibleNodes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return nodes.filter((node) => {
      if (node.status === 'sos' && !filters.criticos) return false;
      if (node.status === 'bateria-baja' && !filters.bateriaBaja) return false;
      if (node.status === 'activos' && !filters.activos && node.type !== 'repetidores') {
        return false;
      }
      if (node.type === 'repetidores' && !filters.repetidores) return false;
      if (node.id === 'CS-001' && !filters.puestosControl) return false;

      if (q && q !== 'cs-002') {
        return (
          node.id.toLowerCase().includes(q) ||
          node.name.toLowerCase().includes(q) ||
          node.sector.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filters, nodes, searchTerm]);

  const handleSelectNode = (nodeId: string) => {
    setSelectedMapNodeId(nodeId);
    setDrawerOpen(true);
  };

  const handleFocusEmergency = () => {
    setSelectedMapNodeId(incident.nodeId);
    setDrawerOpen(true);
    setZoom(1.15);
    setPan({ x: 60, y: 30 });
    showToast(`Mapa centrado en emergencia activa (${incident.nodeId})`, 'my_location');
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const formatElapsedClock = (secs: number) => {
    const hrs = String(Math.floor(secs / 3600)).padStart(2, '0');
    const mins = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const rem = String(secs % 60).padStart(2, '0');
    return `${hrs}:${mins}:${rem}`;
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] flex flex-col overflow-hidden bg-surface-container-lowest">
      {/* 1. TOP TOOLBAR & GEOSPATIAL FILTERS */}
      <div className="z-30 w-full bg-surface-container-lowest/95 backdrop-blur-md px-4 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5 select-none">
        <div className="flex items-center gap-2.5 flex-1 min-w-[260px]">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-base text-outline">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar nodo (ej. CS-002, Sendero, GPS)..."
              className="w-full h-9 pl-8 pr-8 bg-surface-container-low text-on-surface text-xs rounded-lg outline-none focus:bg-surface-container-high transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-2 text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">cancel</span>
              </button>
            )}
          </div>

          {/* Filter Toggles */}
          <div className="hidden xl:flex items-center gap-1.5 bg-surface-container-low p-1 rounded-lg">
            <label className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-lowest text-tertiary-container shadow-2xs cursor-pointer">
              <input
                type="checkbox"
                checked={filters.activos}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, activos: e.target.checked }))
                }
                className="accent-tertiary-container h-3.5 w-3.5"
              />
              <span className="text-[11px] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim inline-block" />
                Activos
              </span>
            </label>

            <label className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-lowest text-on-surface shadow-2xs cursor-pointer">
              <input
                type="checkbox"
                checked={filters.bateriaBaja}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, bateriaBaja: e.target.checked }))
                }
                className="accent-secondary h-3.5 w-3.5"
              />
              <span className="text-[11px] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-secondary-container inline-block" />
                Bat. Baja
              </span>
            </label>

            <label className="flex items-center gap-1 px-2 py-1 rounded bg-error-container text-on-error-container shadow-2xs cursor-pointer">
              <input
                type="checkbox"
                checked={filters.criticos}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, criticos: e.target.checked }))
                }
                className="accent-error h-3.5 w-3.5"
              />
              <span className="text-[11px] font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-error inline-block animate-ping" />
                Críticos / SOS
              </span>
            </label>

            <label className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-lowest text-on-surface-variant hover:text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={filters.repetidores}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, repetidores: e.target.checked }))
                }
                className="accent-secondary h-3.5 w-3.5"
              />
              <span className="text-[11px] font-semibold">Repetidores</span>
            </label>

            <label className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-lowest text-on-surface-variant hover:text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={filters.puestosControl}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    puestosControl: e.target.checked,
                  }))
                }
                className="accent-secondary h-3.5 w-3.5"
              />
              <span className="text-[11px] font-semibold">Puestos Control</span>
            </label>
          </div>
        </div>

        {/* Map Layer Switcher & Emergency Quick-Center */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-container-low p-1 rounded-lg text-on-surface-variant text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLayerMode('topografica')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer transition-colors ${
                layerMode === 'topografica'
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-2xs'
                  : 'hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-xs">terrain</span>
              Topográfica
            </button>
            <button
              type="button"
              onClick={() => setLayerMode('satelital')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer transition-colors ${
                layerMode === 'satelital'
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-2xs'
                  : 'hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-xs">
                satellite_alt
              </span>
              Satelital
            </button>
            <button
              type="button"
              onClick={() => setLayerMode('senderos')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer transition-colors ${
                layerMode === 'senderos'
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-2xs'
                  : 'hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-xs">alt_route</span>
              Senderos
            </button>
          </div>

          <button
            type="button"
            onClick={handleFocusEmergency}
            className="relative flex items-center gap-2 px-3 py-1.5 bg-error text-on-error rounded-lg shadow-sm hover:opacity-95 transition-all group cursor-pointer whitespace-nowrap"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-on-error opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-on-error" />
            </span>
            <span className="text-xs font-bold tracking-tight">
              Centrar en Emergencia ({incident.nodeId})
            </span>
            <span className="material-symbols-outlined text-base group-hover:scale-110 transition-transform">
              my_location
            </span>
          </button>
        </div>
      </div>

      {/* 2. CARTOGRAPHIC CANVAS & RELIEF WORKSPACE */}
      <div
        className={`relative flex-1 w-full h-full overflow-hidden select-none bg-[#e8ede4] ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          setDragging(true);
          setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onMouseMove={(e) => {
          if (!dragging) return;
          setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
      >
        {/* Transformable Map Layer */}
        <div
          className="absolute inset-0 w-full h-full origin-center transition-transform duration-150"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* Satellite Background Layer when Satelital mode selected */}
          {layerMode === 'satelital' && (
            <img
              src={ASSET_IMAGES.tacticalParkMap}
              alt="Vista Satelital del Parque Nacional"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
            />
          )}

          {/* Topographic SVG Canvas */}
          <div
            className={`absolute inset-0 w-full h-full pointer-events-none ${
              layerMode === 'satelital' ? 'opacity-55' : 'opacity-90'
            }`}
          >
            <svg
              className="w-full h-full"
              preserveAspectRatio="none"
              viewBox="0 0 1440 900"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id="forestGrade"
                  x1="0%"
                  x2="100%"
                  y1="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#dde6d5" />
                  <stop offset="50%" stopColor="#cbd8c3" />
                  <stop offset="100%" stopColor="#b6c9ac" />
                </linearGradient>
                <linearGradient
                  id="peakGrade"
                  x1="0%"
                  x2="100%"
                  y1="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#d7ded2" />
                  <stop offset="100%" stopColor="#f0f4ec" />
                </linearGradient>
              </defs>

              {layerMode !== 'satelital' && (
                <>
                  <rect fill="url(#forestGrade)" height="900" width="1440" />
                  <path
                    d="M 0,220 Q 280,140 520,290 T 1100,180 Q 1320,120 1440,240 L 1440,0 L 0,0 Z"
                    fill="url(#peakGrade)"
                    opacity="0.6"
                  />
                  <path
                    d="M 120,400 Q 380,310 680,480 T 1280,360 Q 1380,320 1440,410 L 1440,180 L 0,180 Z"
                    fill="#cfdac9"
                    opacity="0.45"
                  />
                  <path
                    d="M 280,560 Q 640,420 920,620 T 1440,510 L 1440,360 L 0,360 Z"
                    fill="#c3d1bc"
                    opacity="0.35"
                  />
                  <g
                    fill="none"
                    opacity="0.45"
                    stroke="#9ab190"
                    strokeDasharray="4,2"
                    strokeWidth="1"
                  >
                    <ellipse cx="420" cy="240" rx="380" ry="160" />
                    <ellipse cx="440" cy="230" rx="270" ry="110" />
                    <ellipse cx="450" cy="220" rx="140" ry="60" />
                    <ellipse cx="980" cy="480" rx="420" ry="200" />
                    <ellipse cx="960" cy="490" rx="260" ry="120" />
                    <ellipse cx="940" cy="500" rx="110" ry="50" />
                  </g>
                  {/* River */}
                  <path
                    d="M 130,-20 Q 320,210 280,420 T 490,720 Q 560,820 620,920"
                    fill="none"
                    opacity="0.75"
                    stroke="#84d0f8"
                    strokeLinecap="round"
                    strokeWidth="12"
                  />
                  <path
                    d="M 130,-20 Q 320,210 280,420 T 490,720 Q 560,820 620,920"
                    fill="none"
                    opacity="0.9"
                    stroke="#ffffff"
                    strokeDasharray="8,12"
                    strokeWidth="2"
                  />
                  <path
                    d="M 280,420 Q 180,510 80,620"
                    fill="none"
                    opacity="0.6"
                    stroke="#84d0f8"
                    strokeWidth="6"
                  />
                </>
              )}

              {/* Trail Paths (Highlighted in Senderos mode) */}
              <path
                d="M 180,880 Q 240,680 430,640 T 780,510 Q 860,390 920,220"
                fill="none"
                opacity={layerMode === 'senderos' ? 0.95 : 0.7}
                stroke={layerMode === 'senderos' ? '#93000a' : '#5d4037'}
                strokeDasharray="6,4"
                strokeWidth={layerMode === 'senderos' ? 4 : 2.5}
              />
              <path
                d="M 430,640 Q 560,490 710,430 T 960,380"
                fill="none"
                opacity={layerMode === 'senderos' ? 0.95 : 0.55}
                stroke={layerMode === 'senderos' ? '#006688' : '#5d4037'}
                strokeDasharray="4,4"
                strokeWidth={layerMode === 'senderos' ? 3.5 : 2}
              />

              {/* LoRa Mesh Vector Transmission Lines */}
              {!incident.closed && (
                <path
                  className="animate-pulse"
                  d="M 310,310 L 720,210"
                  fill="none"
                  stroke="#ba1a1a"
                  strokeDasharray="6,6"
                  strokeWidth="3.5"
                />
              )}
              <path
                d="M 720,210 L 1050,480"
                fill="none"
                stroke="#006688"
                strokeDasharray="8,4"
                strokeWidth="3"
              />
              <path
                d="M 720,210 L 890,140"
                fill="none"
                opacity="0.45"
                stroke="#006688"
                strokeDasharray="3,3"
                strokeWidth="1.5"
              />
              <path
                d="M 1050,480 L 1260,380"
                fill="none"
                opacity="0.45"
                stroke="#006688"
                strokeDasharray="3,3"
                strokeWidth="1.5"
              />
              <path
                d="M 1050,480 L 860,710"
                fill="none"
                opacity="0.45"
                stroke="#006688"
                strokeDasharray="3,3"
                strokeWidth="1.5"
              />
              <path
                d="M 310,310 L 160,540"
                fill="none"
                opacity="0.35"
                stroke="#ba1a1a"
                strokeDasharray="2,4"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Geographic Annotations */}
          <div className="absolute inset-0 pointer-events-none select-none">
            <span
              className={`absolute left-[11%] top-[14%] text-[11px] font-bold tracking-widest uppercase ${
                layerMode === 'satelital'
                  ? 'text-white/85 drop-shadow'
                  : 'text-on-surface-variant/65'
              }`}
            >
              Valle de los Alerces Milenarios
            </span>
            <span
              className={`absolute left-[22%] top-[43%] text-[11px] tracking-widest uppercase font-semibold ${
                layerMode === 'satelital'
                  ? 'text-secondary-fixed drop-shadow'
                  : 'text-on-secondary-container/85'
              }`}
            >
              Río Manso Superior
            </span>
            <span
              className={`absolute left-[48%] top-[12%] text-[11px] font-bold tracking-widest uppercase ${
                layerMode === 'satelital'
                  ? 'text-white/85 drop-shadow'
                  : 'text-on-surface-variant/65'
              }`}
            >
              Cordón Ventisquero (2,180 msnm)
            </span>
            <span
              className={`absolute left-[63%] top-[64%] text-[11px] font-bold tracking-widest uppercase ${
                layerMode === 'satelital'
                  ? 'text-white/85 drop-shadow'
                  : 'text-on-surface-variant/65'
              }`}
            >
              Sector Base Campamento El Arrayán
            </span>
          </div>

          {/* HOP RF METRIC TAGS */}
          {!incident.closed && (
            <div className="absolute left-[34%] top-[26%] -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-container-lowest/95 backdrop-blur-md rounded-md shadow-md text-[11px] tabular-nums whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-error animate-ping" />
                <span className="text-error font-bold">SALTO 1: 3.4 km</span>
                <span className="text-outline-variant">|</span>
                <span className="text-on-surface font-mono">
                  RSSI: -84 dBm
                </span>
                <span className="text-outline-variant">|</span>
                <span className="text-secondary font-mono">SNR: +6.8 dB</span>
              </div>
            </div>
          )}

          <div className="absolute left-[61%] top-[36%] -translate-x-1/2 -translate-y-1/2 z-20">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-container-lowest/95 backdrop-blur-md rounded-md shadow-md text-[11px] tabular-nums whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="text-primary font-bold">SALTO 2: 5.1 km</span>
              <span className="text-outline-variant">|</span>
              <span className="text-on-surface font-mono">RSSI: -92 dBm</span>
              <span className="text-outline-variant">|</span>
              <span className="text-secondary font-mono">SNR: +3.2 dB</span>
            </div>
          </div>

          {/* PHYSICAL NODES ON CANVAS */}
          {visibleNodes.map((node) => {
            const isSelected = node.id === selectedNode.id;
            const isSos = node.status === 'sos';
            const isGateway = node.id === 'CS-001';
            const isRepeater =
              node.type === 'repetidores' && node.id !== 'CS-001';
            const isLowBat = node.status === 'bateria-baja';
            const isOffline = node.status === 'sin-comunicacion';

            if (isSos) {
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-25 cursor-pointer"
                >
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-24 h-24 rounded-full bg-error/20 animate-ping" />
                    <div className="absolute w-16 h-16 rounded-full bg-error/30 animate-pulse" />
                    <div
                      className={`relative w-12 h-12 rounded-full bg-error text-on-error flex items-center justify-center shadow-xl ring-4 ${
                        isSelected ? 'ring-white' : 'ring-error-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-2xl animate-bounce">
                        sos
                      </span>
                    </div>
                    <div className="absolute top-14 left-1/2 -translate-x-1/2 whitespace-nowrap bg-error text-on-error px-2 py-0.5 rounded shadow-lg flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">
                        emergency
                      </span>
                      <span className="text-[11px] font-bold tracking-wide">
                        {node.id}: PÁNICO ACTIVO
                      </span>
                    </div>
                  </div>
                </button>
              );
            }

            if (isGateway) {
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
                >
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform ring-4 ${
                        isSelected ? 'ring-secondary' : 'ring-primary-fixed'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xl">
                        hub
                      </span>
                    </div>
                    <div className="mt-1.5 bg-primary text-on-primary px-2 py-0.5 rounded shadow text-center whitespace-nowrap">
                      <span className="text-[11px] font-bold block leading-tight">
                        GATEWAY {node.id}
                      </span>
                      <span className="text-[10px] text-primary-fixed block leading-tight">
                        Caseta Central Guardaparques
                      </span>
                    </div>
                  </div>
                </button>
              );
            }

            if (isRepeater && node.id === 'CS-005') {
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
                >
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full bg-tertiary-container text-tertiary-fixed flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ring-2 ${
                        isSelected ? 'ring-secondary' : 'ring-tertiary-fixed/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base">
                        cell_tower
                      </span>
                    </div>
                    <div className="mt-1 bg-surface-container-lowest/90 px-1.5 py-0.5 rounded shadow-2xs text-center whitespace-nowrap">
                      <span className="text-[11px] text-on-surface font-bold block leading-none">
                        {node.id}
                      </span>
                      <span className="text-[10px] text-on-tertiary-fixed-variant leading-none">
                        Repetidor Cumbre
                      </span>
                    </div>
                  </div>
                </button>
              );
            }

            if (isLowBat) {
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
                >
                  <div className="relative flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-md group-hover:scale-110 transition-transform ring-2 ring-secondary/50">
                      <span className="material-symbols-outlined text-base text-error">
                        battery_alert
                      </span>
                    </div>
                    <div className="mt-1 bg-surface-container-lowest/90 px-1.5 py-0.5 rounded shadow-2xs text-center whitespace-nowrap">
                      <span className="text-[11px] text-on-surface font-semibold block leading-none">
                        {node.id}
                      </span>
                      <span className="text-[10px] text-error font-bold leading-none tabular-nums">
                        Bat: {node.batteryPct}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            }

            if (isOffline) {
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer opacity-80 hover:opacity-100 transition-opacity group"
                >
                  <div className="relative flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-base">
                        signal_disconnected
                      </span>
                    </div>
                    <div className="mt-1 bg-surface-container-lowest/90 px-1.5 py-0.5 rounded shadow-2xs text-center whitespace-nowrap">
                      <span className="text-[11px] text-on-surface-variant font-bold block leading-none">
                        {node.id}
                      </span>
                      <span className="text-[10px] text-error font-medium leading-none">
                        Sin señal (2h)
                      </span>
                    </div>
                  </div>
                </button>
              );
            }

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node.id)}
                style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-15 cursor-pointer group"
              >
                <div
                  className={`w-7 h-7 rounded-full bg-surface-container-lowest text-tertiary-container flex items-center justify-center shadow-sm group-hover:scale-125 transition-transform ring-2 ${
                    isSelected ? 'ring-primary scale-125' : 'ring-tertiary-fixed-dim'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      node.type === 'repetidores'
                        ? 'bg-secondary'
                        : 'bg-tertiary-fixed-dim'
                    }`}
                  />
                </div>
                <span className="hidden group-hover:block absolute top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap shadow">
                  {node.id} ({node.name})
                </span>
              </button>
            );
          })}
        </div>

        {/* MAP ZOOM CONTROLS (Bottom-Left) */}
        <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-2">
          <div className="bg-surface-container-lowest/95 backdrop-blur-md p-1 rounded-lg shadow-lg flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
              title="Aumentar zoom"
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">add</span>
            </button>
            <div className="h-px bg-surface-container" />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
              title="Reducir zoom"
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">remove</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetView}
            title="Restablecer vista general"
            className="h-8 px-2.5 bg-surface-container-lowest/95 backdrop-blur-md rounded-lg shadow-lg text-on-surface-variant hover:text-on-surface flex items-center justify-center gap-1 text-[11px] font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">crop_free</span>
            <span>Ajustar Todo</span>
          </button>
        </div>

        {/* CARTOGRAPHIC MAP LEGEND (Bottom-Center) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden md:flex items-center gap-4 px-4 py-2 bg-surface-container-lowest/95 backdrop-blur-md rounded-xl shadow-lg">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-error animate-ping" />
            <span className="text-[11px] font-bold text-on-surface">
              Pánico Activo
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim" />
            <span className="text-[11px] font-bold text-on-surface">
              Enlace Operativo
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-primary" />
            <span className="text-[11px] font-bold text-on-surface">
              Gateway Base
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-error border-b border-dashed border-error" />
            <span className="text-[11px] font-bold text-on-surface">
              Ruta de Transmisión LoRa
            </span>
          </div>
        </div>

        {/* Floating Toggle to Reopen Drawer if Closed */}
        {!drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="absolute top-4 right-4 z-30 px-3.5 py-2 rounded-xl bg-primary text-on-primary shadow-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">
              analytics
            </span>
            <span>Mostrar Telemetría ({selectedNode.id})</span>
          </button>
        )}

        {/* 3. SLIDE-OVER TECHNICAL TELEMETRY PANEL */}
        {drawerOpen && (
          <aside className="absolute top-4 right-4 bottom-4 w-96 max-w-[calc(100vw-2rem)] z-30 flex flex-col bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden">
            {/* Banner Header */}
            <div
              className={`px-4 py-3 flex items-start justify-between gap-2 ${
                selectedNode.status === 'sos'
                  ? 'bg-error text-on-error'
                  : 'bg-primary text-on-primary'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`material-symbols-outlined text-2xl ${
                    selectedNode.status === 'sos' ? 'animate-bounce' : ''
                  }`}
                >
                  {selectedNode.status === 'sos'
                    ? 'notifications_active'
                    : 'router'}
                </span>
                <div>
                  <span className="text-[11px] tracking-wider uppercase opacity-90 block leading-tight font-bold">
                    {selectedNode.status === 'sos'
                      ? 'Alerta Crítica • LoRa SOS'
                      : `${selectedNode.roleLabel} • 915 MHz`}
                  </span>
                  <h2 className="font-display text-base font-bold leading-tight">
                    Nodo {selectedNode.id}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar panel"
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded hover:bg-white/20 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Geographic Context */}
            <div className="px-4 py-2.5 bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-primary font-bold truncate">
                  {selectedNode.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    selectedNode.status === 'sos'
                      ? 'bg-error-container text-on-error-container'
                      : selectedNode.status === 'sin-comunicacion'
                      ? 'bg-surface-container-highest text-on-surface-variant'
                      : 'bg-tertiary-container text-tertiary-fixed'
                  }`}
                >
                  {selectedNode.status === 'sos'
                    ? 'EMERGENCIA'
                    : selectedNode.status === 'sin-comunicacion'
                    ? 'SIN SEÑAL'
                    : 'OPERATIVO'}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] tabular-nums">
                <span>{selectedNode.dmsCoordinates}</span>
                <span className="font-bold text-on-surface">
                  Altitud: {selectedNode.altitudeM} msnm
                </span>
              </div>
            </div>

            {/* Scrollable Inspection Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 flex flex-col gap-4">
              {/* Event Status Card */}
              <div className="p-3 bg-surface-container rounded-xl flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
                    Estado del Evento
                  </span>
                  <span
                    className={`text-[11px] font-mono font-bold tabular-nums ${
                      selectedNode.status === 'sos'
                        ? 'text-error'
                        : 'text-secondary'
                    }`}
                  >
                    {selectedNode.status === 'sos'
                      ? `T+ ${formatElapsedClock(incident.elapsedSeconds)}`
                      : selectedNode.lastSeenRelative}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedNode.status === 'sos'
                        ? 'bg-error text-on-error'
                        : 'bg-primary text-on-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">
                      {selectedNode.status === 'sos' ? 'touch_app' : 'sensors'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-on-surface font-bold leading-tight">
                      {selectedNode.status === 'sos'
                        ? 'BOTÓN FÍSICO PULSADO'
                        : 'TELEMETRÍA HEARTBEAT OK'}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Última trama: {selectedNode.lastSeenTime}
                    </p>
                  </div>
                </div>
              </div>

              {/* Telemetry Metrics Bento */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
                  Telemetría de Enlace RF &amp; Hardware
                </span>
                <div className="grid grid-cols-2 gap-2 tabular-nums">
                  <div className="p-2.5 bg-surface-container-low rounded-xl flex flex-col justify-between">
                    <span className="text-[11px] text-on-surface-variant flex items-center justify-between">
                      Potencia RSSI
                      <span className="material-symbols-outlined text-xs text-on-tertiary-container">
                        signal_cellular_alt
                      </span>
                    </span>
                    <div className="mt-1">
                      <span className="text-lg font-bold text-on-surface font-mono">
                        {selectedNode.status === 'sin-comunicacion'
                          ? '--'
                          : selectedNode.rssiDbm}
                      </span>{' '}
                      <span className="text-[11px] text-on-surface-variant">
                        dBm
                      </span>
                    </div>
                    <span className="mt-1 text-[10px] text-tertiary-container font-semibold">
                      {selectedNode.linkQualityLabel}
                    </span>
                  </div>

                  <div className="p-2.5 bg-surface-container-low rounded-xl flex flex-col justify-between">
                    <span className="text-[11px] text-on-surface-variant flex items-center justify-between">
                      Batería Nodo
                      <span className="material-symbols-outlined text-xs text-secondary">
                        solar_power
                      </span>
                    </span>
                    <div className="mt-1">
                      <span className="text-lg font-bold text-on-surface font-mono">
                        {selectedNode.batteryPct}%
                      </span>{' '}
                      <span className="text-[11px] text-on-surface-variant">
                        · {selectedNode.voltageV}V
                      </span>
                    </div>
                    <span className="mt-1 text-[10px] text-secondary font-semibold">
                      {selectedNode.solarCharging
                        ? 'Carga Solar Normal'
                        : 'Sin carga solar'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-surface-container-low rounded-xl flex flex-col justify-between">
                    <span className="text-[11px] text-on-surface-variant flex items-center justify-between">
                      Modulación LoRa
                      <span className="material-symbols-outlined text-xs text-outline">
                        tune
                      </span>
                    </span>
                    <div className="mt-1">
                      <span className="text-sm font-bold text-on-surface font-mono">
                        SF10 / 125k
                      </span>
                    </div>
                    <span className="mt-1 text-[10px] text-on-surface-variant">
                      Poder TX: 20 dBm
                    </span>
                  </div>

                  <div className="p-2.5 bg-surface-container-low rounded-xl flex flex-col justify-between">
                    <span className="text-[11px] text-on-surface-variant flex items-center justify-between">
                      Entrega Paquetes
                      <span className="material-symbols-outlined text-xs text-on-tertiary-container">
                        verified
                      </span>
                    </span>
                    <div className="mt-1">
                      <span className="text-sm font-bold text-on-surface font-mono">
                        4 / 4 Tx
                      </span>
                    </div>
                    <span className="mt-1 text-[10px] text-tertiary-container font-semibold">
                      0% Pérdida (Ack OK)
                    </span>
                  </div>
                </div>
              </div>

              {/* Mesh Multi-Hop Breakdown */}
              <div className="p-3 bg-surface-container-low rounded-xl flex flex-col gap-2">
                <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
                  Topología de Salto Mesh
                </span>
                <div className="relative flex flex-col gap-3 pl-4">
                  <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-surface-container-highest" />
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-error ring-4 ring-error-container relative z-10" />
                      <span className="text-xs text-on-surface font-bold">
                        {selectedNode.id} (Origen)
                      </span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant font-mono">
                      {selectedNode.lastSeenTime.split(' ')[0]}
                    </span>
                  </div>
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-secondary ring-4 ring-secondary-container relative z-10" />
                      <span className="text-xs text-on-surface font-medium">
                        CS-005 (Repetidor Cumbre)
                      </span>
                    </div>
                    <span className="text-[11px] text-secondary font-mono">
                      +180ms
                    </span>
                  </div>
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary-fixed relative z-10" />
                      <span className="text-xs text-on-surface font-bold">
                        CS-001 (Gateway Guardaparques)
                      </span>
                    </div>
                    <span className="text-[11px] text-primary font-mono">
                      +340ms
                    </span>
                  </div>
                </div>
              </div>

              {/* Environmental Weather Sensing */}
              <div className="p-2.5 bg-surface-container rounded-xl flex items-center justify-between tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-base">
                    thermostat
                  </span>
                  <span className="text-xs text-on-surface">
                    Ambiente sensor: <strong>{selectedNode.temperatureC}°C</strong>{' '}
                    • Hum: <strong>{selectedNode.humidityPct}%</strong>
                  </span>
                </div>
                <span className="text-[11px] font-mono text-outline">
                  BME280
                </span>
              </div>
            </div>

            {/* Mission-Critical Action Footer */}
            <div className="p-4 bg-surface-container-lowest shadow-lg flex flex-col gap-2 border-t border-surface-container">
              <button
                type="button"
                onClick={() => setActiveRoute('gestion-de-emergencias')}
                className="w-full h-10 bg-error text-on-error rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow hover:opacity-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">
                  emergency_share
                </span>
                <span>Despachar Equipo de Rescate</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={testAcousticSiren}
                  className="h-9 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base text-secondary">
                    campaign
                  </span>
                  <span>Activar Baliza Sonora</span>
                </button>
                <button
                  type="button"
                  onClick={transmitVhfPosition}
                  className="h-9 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base text-secondary">
                    radio
                  </span>
                  <span>Canal VHF Guardap.</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
