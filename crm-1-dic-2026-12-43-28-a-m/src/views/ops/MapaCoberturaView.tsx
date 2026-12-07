import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

export const MapaCoberturaView: React.FC = () => {
  const { nodes, selectedNodeId, setSelectedNodeId, navigateToOps, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('CS-002 - Sendero Los Robles');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'low' | 'critical'>('all');
  const [layerMode, setLayerMode] = useState<'topo' | 'sat'>('topo');
  const [showCoverageRing, setShowCoverageRing] = useState(true);
  const [showMeshRoute, setShowMeshRoute] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [scanning, setScanning] = useState(false);

  const inspectedNode =
    nodes.find((n) => n.id === selectedNodeId) ||
    nodes.find((n) => n.id === 'CS-002') ||
    nodes[0];

  const handleRescan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      showToast('radar', 'Malla LoRa re-escaneada: latencia promedio 324 ms (0% pérdidas).');
    }, 1000);
  };

  const handleNodeSelect = (id: string) => {
    setSelectedNodeId(id);
    const n = nodes.find((item) => item.id === id);
    if (n) {
      setSearchQuery(`${n.id} - ${n.location}`);
    }
  };

  const isCritical = inspectedNode.status === 'Alerta SOS' || inspectedNode.status === 'Batería Crítica';

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Sub-header Operativo */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/15">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded bg-error-container text-error flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[28px] animate-pulse">radar</span>
          </div>
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[16px] font-semibold text-primary">
                Mapa Táctico de Cobertura y Topología LoRa MESH
              </h1>
              <span className="px-2 py-0.5 rounded bg-error text-on-error font-mono text-[11px] uppercase tracking-wider font-bold">
                ALERTA ACTIVA
              </span>
            </div>
            <span className="text-[12px] text-on-surface-variant">
              Sector: Parque Nacional Bosques del Sur | Gateway Central Torre Alfa (CH_01 @ 915 MHz)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded text-[12px]">
            <span className="material-symbols-outlined text-secondary text-[18px]">alt_route</span>
            <span className="text-on-surface">Ruta Activa:</span>
            <span className="font-mono text-secondary font-semibold">
              CS-002 → CS-005 → CS-001 → GW-01
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded text-[12px]">
            <span className="material-symbols-outlined text-tertiary-container text-[18px]">
              timer
            </span>
            <span className="text-on-surface">Latencia Malla:</span>
            <span className="font-mono text-primary font-semibold tabular-nums">
              324 ms (3 Saltos)
            </span>
          </div>
          <button
            type="button"
            onClick={handleRescan}
            className="px-3 py-1.5 bg-secondary text-on-secondary text-[12px] font-semibold rounded flex items-center gap-1.5 hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-[16px] ${scanning ? 'animate-spin' : ''}`}
            >
              refresh
            </span>
            <span>{scanning ? 'Escaneando...' : 'Re-escanear Malla'}</span>
          </button>
        </div>
      </div>

      {/* 1. Barra de Control Superior del Mapa */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 bg-surface-container-lowest p-3 rounded-xl shadow-sm border border-outline-variant/15">
        <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded flex-1 max-w-xl">
          <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              const q = e.target.value.toLowerCase();
              const match = nodes.find(
                (n) => n.id.toLowerCase() === q.trim() || n.id.toLowerCase().includes(q.split(' ')[0])
              );
              if (match) setSelectedNodeId(match.id);
            }}
            placeholder="Buscar nodo, repetidor o referencia geográfica (ej. CS-002, Mirador)..."
            className="bg-transparent border-none text-on-surface placeholder:text-on-surface-variant text-[12px] focus:outline-none w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
              title="Limpiar búsqueda"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">device_hub</span>
            <span>Todos</span>
            <span className="font-mono bg-white/20 px-1 rounded tabular-nums">48</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
              statusFilter === 'active'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-tertiary-container text-[16px]">
              check_circle
            </span>
            <span>Activos</span>
            <span className="font-mono bg-surface-container-highest text-on-surface px-1 rounded tabular-nums">
              42
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('low')}
            className={`px-3 py-1.5 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
              statusFilter === 'low'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[#7a5200] text-[16px]">
              battery_alert
            </span>
            <span>Batería Baja</span>
            <span className="font-mono bg-[#f2b84b]/30 text-[#7a5200] px-1 rounded font-bold tabular-nums">
              4
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('critical')}
            className={`px-3 py-1.5 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
              statusFilter === 'critical'
                ? 'bg-error text-on-error'
                : 'bg-error-container text-error'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">emergency</span>
            <span>Críticos / Alerta</span>
            <span className="font-mono bg-error text-on-error px-1 rounded font-bold tabular-nums">
              2
            </span>
          </button>
        </div>

        {/* Layer Switches */}
        <div className="flex flex-wrap items-center gap-2 bg-surface-container-low p-1 rounded shrink-0">
          <button
            type="button"
            onClick={() => setLayerMode('topo')}
            className={`px-2 py-1 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
              layerMode === 'topo'
                ? 'bg-surface-container-lowest shadow-sm text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">terrain</span>
            <span>Topográfico</span>
          </button>
          <button
            type="button"
            onClick={() => setLayerMode('sat')}
            className={`px-2 py-1 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
              layerMode === 'sat'
                ? 'bg-surface-container-lowest shadow-sm text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">satellite_alt</span>
            <span>Satelital</span>
          </button>
          <div className="h-4 w-px bg-outline-variant hidden sm:block" />
          <label className="flex items-center gap-1 px-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showCoverageRing}
              onChange={(e) => setShowCoverageRing(e.target.checked)}
              className="accent-secondary w-3.5 h-3.5 cursor-pointer"
            />
            <span className="text-[11px] font-semibold text-on-surface">Radio LoRa (15 km)</span>
          </label>
          <label className="flex items-center gap-1 px-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showMeshRoute}
              onChange={(e) => setShowMeshRoute(e.target.checked)}
              className="accent-secondary w-3.5 h-3.5 cursor-pointer"
            />
            <span className="text-[11px] font-semibold text-on-surface">Ruta Mesh</span>
          </label>
        </div>
      </div>

      {/* 2. Área Central: Mapa Táctico Interactivo */}
      <div className="relative w-full h-[700px] bg-[#1a2936] rounded-xl overflow-hidden shadow-lg flex select-none">
        {/* SVG Interactive Map Canvas */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <svg
            className="w-full h-full transition-transform duration-200"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 1400 800"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="tactical-grid" width="70" height="70" patternUnits="userSpaceOnUse">
                <path
                  d="M 70 0 L 0 0 0 70"
                  fill="none"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="1"
                />
                <circle cx="70" cy="70" r="1" fill="rgba(255,255,255,0.15)" />
              </pattern>
              <radialGradient id="gw-coverage" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#006688" stopOpacity="0.32" />
                <stop offset="60%" stopColor="#006688" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#006688" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="sos-pulse-radial" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ba1a1a" stopOpacity="0.55" />
                <stop offset="50%" stopColor="#ba1a1a" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#ba1a1a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Base terrain */}
            <rect
              width="1400"
              height="800"
              fill={layerMode === 'sat' ? '#0f1c18' : '#13212c'}
            />

            {/* Topographic Contours */}
            <g fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.2">
              <path d="M -50 180 C 150 120, 320 220, 520 140 C 720 60, 950 120, 1150 70 C 1300 40, 1450 110, 1500 130" />
              <path d="M -50 240 C 180 180, 350 270, 580 200 C 800 130, 1020 180, 1220 120 C 1350 90, 1450 170, 1500 180" />
              <path d="M -50 320 C 220 260, 390 340, 640 280 C 860 210, 1090 260, 1290 200 C 1390 180, 1450 230, 1500 240" />
              <path
                d="M -50 420 C 160 390, 420 480, 700 410 C 940 350, 1180 430, 1450 360"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1.5"
              />
              <path d="M -50 510 C 210 470, 480 570, 770 490 C 1020 420, 1240 510, 1450 450" />
              <path d="M -50 620 C 180 580, 450 670, 740 600 C 990 530, 1220 620, 1450 560" />
              <path d="M -50 730 C 250 690, 520 780, 810 710 C 1060 640, 1310 720, 1450 680" />
            </g>

            {/* UTM Grid */}
            <rect width="1400" height="800" fill="url(#tactical-grid)" />

            {/* River */}
            <path
              d="M 120 780 C 280 690, 420 540, 560 480 C 720 420, 890 490, 1050 380 C 1180 300, 1320 220, 1420 180"
              fill="none"
              stroke="#247BA0"
              strokeDasharray="8 3"
              strokeOpacity="0.35"
              strokeWidth="3"
            />
            <text
              x="320"
              y="620"
              fill="#8ad5fe"
              fillOpacity="0.4"
              fontFamily="JetBrains Mono"
              fontSize="11"
              letterSpacing="2"
            >
              CAÑÓN DEL RÍO CLARO
            </text>
            <text
              x="760"
              y="240"
              fill="#8ad5fe"
              fillOpacity="0.4"
              fontFamily="JetBrains Mono"
              fontSize="11"
              letterSpacing="2"
            >
              CERRO ALTO - COTA 3,120 M
            </text>
            <text
              x="180"
              y="340"
              fill="#ffdad6"
              fillOpacity="0.5"
              fontFamily="JetBrains Mono"
              fontSize="11"
              letterSpacing="2"
            >
              SENDERO LOS ROBLES (SECTOR CRÍTICO)
            </text>

            {/* Gateway Coverage Ring */}
            {showCoverageRing && (
              <>
                <circle
                  cx="940"
                  cy="460"
                  r="380"
                  fill="url(#gw-coverage)"
                  stroke="#006688"
                  strokeDasharray="6 4"
                  strokeOpacity="0.6"
                  strokeWidth="1.5"
                />
                <circle
                  cx="940"
                  cy="460"
                  r="220"
                  fill="none"
                  stroke="#006688"
                  strokeDasharray="4 4"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <text x="1170" y="220" fill="#84d0f8" fontFamily="JetBrains Mono" fontSize="11">
                  Radio Cobertura GW 15km
                </text>
              </>
            )}

            {/* Animated Mesh Route */}
            {showMeshRoute && (
              <>
                <polyline
                  points="290,410 590,260 780,360 940,460"
                  fill="none"
                  stroke="#ffdad6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.2"
                  strokeWidth="8"
                />
                <polyline
                  points="290,410 590,260 780,360 940,460"
                  fill="none"
                  stroke="#8ad5fe"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                />
                <polyline
                  points="290,410 590,260 780,360 940,460"
                  fill="none"
                  stroke="#ba1a1a"
                  strokeDasharray="10 14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="48"
                    to="0"
                    dur="1.2s"
                    repeatCount="indefinite"
                  />
                </polyline>

                {/* Hop Badges */}
                <g transform="translate(420, 310)">
                  <rect
                    x="-45"
                    y="-12"
                    width="90"
                    height="24"
                    rx="4"
                    fill="#00162e"
                    stroke="rgba(255,255,255,0.2)"
                  />
                  <text
                    x="0"
                    y="4"
                    fill="#ffffff"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    -78 dBm | 120ms
                  </text>
                </g>
                <g transform="translate(680, 295)">
                  <rect
                    x="-45"
                    y="-12"
                    width="90"
                    height="24"
                    rx="4"
                    fill="#00162e"
                    stroke="rgba(255,255,255,0.2)"
                  />
                  <text
                    x="0"
                    y="4"
                    fill="#ffffff"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    -84 dBm | 98ms
                  </text>
                </g>
                <g transform="translate(870, 395)">
                  <rect
                    x="-45"
                    y="-12"
                    width="90"
                    height="24"
                    rx="4"
                    fill="#00162e"
                    stroke="rgba(255,255,255,0.2)"
                  />
                  <text
                    x="0"
                    y="4"
                    fill="#ffffff"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    -69 dBm | 106ms
                  </text>
                </g>

                {/* Secondary Mesh Links */}
                <line
                  x1="590"
                  y1="260"
                  x2="480"
                  y2="150"
                  stroke="#71dba1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <line
                  x1="780"
                  y1="360"
                  x2="880"
                  y2="230"
                  stroke="#71dba1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <line
                  x1="940"
                  y1="460"
                  x2="1140"
                  y2="490"
                  stroke="#71dba1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <line
                  x1="940"
                  y1="460"
                  x2="980"
                  y2="650"
                  stroke="#71dba1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                />
                <line
                  x1="780"
                  y1="360"
                  x2="680"
                  y2="580"
                  stroke="#f2b84b"
                  strokeDasharray="4 2"
                  strokeOpacity="0.5"
                  strokeWidth="1.2"
                />
              </>
            )}

            {/* Secondary Operational Nodes */}
            {(statusFilter === 'all' || statusFilter === 'active') && (
              <>
                <g
                  className="cursor-pointer hover:opacity-80"
                  transform="translate(480, 150)"
                  onClick={() => handleNodeSelect('CS-004')}
                >
                  <circle cx="0" cy="0" r="14" fill="#00311c" stroke="#71dba1" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="4" fill="#71dba1" />
                  <text
                    x="0"
                    y="-18"
                    fill="#71dba1"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    CS-004
                  </text>
                  <text
                    x="0"
                    y="24"
                    fill="#eceef0"
                    fontFamily="Plus Jakarta Sans"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    Vado Norte (OK)
                  </text>
                </g>

                <g
                  className="cursor-pointer hover:opacity-80"
                  transform="translate(880, 230)"
                  onClick={() => handleNodeSelect('CS-014')}
                >
                  <circle cx="0" cy="0" r="14" fill="#00311c" stroke="#71dba1" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="4" fill="#71dba1" />
                  <text
                    x="0"
                    y="-18"
                    fill="#71dba1"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    CS-014
                  </text>
                  <text
                    x="0"
                    y="24"
                    fill="#eceef0"
                    fontFamily="Plus Jakarta Sans"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    Refugio Cima
                  </text>
                </g>

                <g
                  className="cursor-pointer hover:opacity-80"
                  transform="translate(980, 650)"
                  onClick={() => handleNodeSelect('CS-006')}
                >
                  <circle cx="0" cy="0" r="14" fill="#00311c" stroke="#71dba1" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="4" fill="#71dba1" />
                  <text
                    x="0"
                    y="-18"
                    fill="#71dba1"
                    fontFamily="JetBrains Mono"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    CS-006
                  </text>
                  <text
                    x="0"
                    y="24"
                    fill="#eceef0"
                    fontFamily="Plus Jakarta Sans"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    Torre Sur (OK)
                  </text>
                </g>
              </>
            )}

            {/* Low Battery Warning Node CS-003 */}
            {(statusFilter === 'all' || statusFilter === 'low' || statusFilter === 'critical') && (
              <g
                className="cursor-pointer hover:opacity-90"
                transform="translate(680, 580)"
                onClick={() => handleNodeSelect('CS-003')}
              >
                <circle cx="0" cy="0" r="18" fill="rgba(242, 184, 75, 0.15)" />
                <circle cx="0" cy="0" r="14" fill="#2d2200" stroke="#f2b84b" strokeWidth="2" />
                <circle cx="0" cy="0" r="5" fill="#f2b84b" />
                <text
                  x="0"
                  y="-20"
                  fill="#f2b84b"
                  fontFamily="JetBrains Mono"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  CS-003 [18% BAT]
                </text>
                <text
                  x="0"
                  y="25"
                  fill="#f2b84b"
                  fontFamily="Plus Jakarta Sans"
                  fontSize="9"
                  textAnchor="middle"
                >
                  Cresta (Precaución)
                </text>
              </g>
            )}

            {/* Relay CS-005 */}
            {(statusFilter === 'all' || statusFilter === 'active') && (
              <g
                className="cursor-pointer"
                transform="translate(590, 260)"
                onClick={() => handleNodeSelect('CS-005')}
              >
                <circle cx="0" cy="0" r="18" fill="#142b45" stroke="#8ad5fe" strokeWidth="2" />
                <circle cx="0" cy="0" r="6" fill="#8ad5fe" />
                <rect
                  x="-38"
                  y="-36"
                  width="76"
                  height="18"
                  rx="3"
                  fill="#00162e"
                  stroke="#8ad5fe"
                  strokeWidth="0.8"
                />
                <text
                  x="0"
                  y="-23"
                  fill="#8ad5fe"
                  fontFamily="JetBrains Mono"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  CS-005 (REP)
                </text>
                <text
                  x="0"
                  y="30"
                  fill="#ffffff"
                  fontFamily="Plus Jakarta Sans"
                  fontSize="9"
                  fontWeight="500"
                  textAnchor="middle"
                >
                  Repetidor Cerro Alto
                </text>
              </g>
            )}

            {/* Relay CS-001 */}
            {(statusFilter === 'all' || statusFilter === 'active') && (
              <g
                className="cursor-pointer"
                transform="translate(780, 360)"
                onClick={() => handleNodeSelect('CS-001')}
              >
                <circle cx="0" cy="0" r="18" fill="#142b45" stroke="#8ad5fe" strokeWidth="2" />
                <circle cx="0" cy="0" r="6" fill="#8ad5fe" />
                <rect
                  x="-38"
                  y="-36"
                  width="76"
                  height="18"
                  rx="3"
                  fill="#00162e"
                  stroke="#8ad5fe"
                  strokeWidth="0.8"
                />
                <text
                  x="0"
                  y="-23"
                  fill="#8ad5fe"
                  fontFamily="JetBrains Mono"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  CS-001 (REP)
                </text>
                <text
                  x="0"
                  y="30"
                  fill="#ffffff"
                  fontFamily="Plus Jakarta Sans"
                  fontSize="9"
                  fontWeight="500"
                  textAnchor="middle"
                >
                  Repetidor El Mirador
                </text>
              </g>
            )}

            {/* Gateway Central GW-01 */}
            <g
              className="cursor-pointer"
              transform="translate(940, 460)"
              onClick={() => handleNodeSelect('GW-01')}
            >
              <circle
                cx="0"
                cy="0"
                r="44"
                fill="none"
                stroke="#006688"
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />
              <circle
                cx="0"
                cy="0"
                r="30"
                fill="none"
                stroke="#8ad5fe"
                strokeOpacity="0.7"
                strokeWidth="2"
              />
              <rect
                x="-20"
                y="-20"
                width="40"
                height="40"
                rx="8"
                fill="#00162e"
                stroke="#8ad5fe"
                strokeWidth="2.5"
              />
              <path d="M 0 -12 L -8 10 L 8 10 Z" fill="none" stroke="#8ad5fe" strokeWidth="2" />
              <circle cx="0" cy="-12" r="3" fill="#ffffff" />
              <g transform="translate(0, 36)">
                <rect
                  x="-74"
                  y="0"
                  width="148"
                  height="34"
                  rx="4"
                  fill="#00162e"
                  stroke="#8ad5fe"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="14"
                  fill="#ffffff"
                  fontFamily="Plus Jakarta Sans"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  GATEWAY CENTRAL GW-01
                </text>
                <text
                  x="0"
                  y="27"
                  fill="#8ad5fe"
                  fontFamily="JetBrains Mono"
                  fontSize="8"
                  textAnchor="middle"
                >
                  Torre de Control Base | Fibra/Sat
                </text>
              </g>
            </g>

            {/* SOS Emitter CS-002 */}
            {(statusFilter === 'all' || statusFilter === 'critical') && (
              <g
                className="cursor-pointer"
                transform="translate(290, 410)"
                onClick={() => handleNodeSelect('CS-002')}
              >
                <circle cx="0" cy="0" r="70" fill="url(#sos-pulse-radial)">
                  <animate
                    attributeName="r"
                    from="20"
                    to="85"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.9"
                    to="0"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle cx="0" cy="0" r="45" fill="none" stroke="#ba1a1a" strokeWidth="2">
                  <animate
                    attributeName="r"
                    from="15"
                    to="55"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="1"
                    to="0"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle cx="0" cy="0" r="22" fill="#ba1a1a" stroke="#ffffff" strokeWidth="3" />
                <path
                  d="M -6 -7 L 6 -7 L 3 3 L -3 3 Z M -2 6 L 2 6 L 2 9 L -2 9 Z"
                  fill="#ffffff"
                />
                <g transform="translate(0, -32)">
                  <rect
                    x="-68"
                    y="-12"
                    width="136"
                    height="24"
                    rx="4"
                    fill="#ba1a1a"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="4"
                    fill="#ffffff"
                    fontFamily="Plus Jakarta Sans"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    EMERGENCIA: CS-002
                  </text>
                </g>
                <text
                  x="0"
                  y="38"
                  fill="#ffffff"
                  fontFamily="Plus Jakarta Sans"
                  fontSize="10"
                  fontWeight="600"
                  paintOrder="stroke"
                  stroke="#00162e"
                  strokeWidth="2"
                  textAnchor="middle"
                >
                  Sendero Los Robles
                </text>
              </g>
            )}

            {/* Compass Rose & Scale */}
            <g transform="translate(70, 720)">
              <circle
                cx="0"
                cy="0"
                r="24"
                fill="#00162e"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1"
              />
              <path d="M 0 -18 L 4 0 L -4 0 Z" fill="#ba1a1a" />
              <path d="M 0 18 L 4 0 L -4 0 Z" fill="#74777e" />
              <path d="M 18 0 L 0 4 L 0 -4 Z" fill="#74777e" />
              <path d="M -18 0 L 0 4 L 0 -4 Z" fill="#74777e" />
              <text
                x="0"
                y="-7"
                fill="#ffffff"
                fontFamily="Plus Jakarta Sans"
                fontSize="9"
                fontWeight="bold"
                textAnchor="middle"
              >
                N
              </text>
            </g>

            <g transform="translate(140, 730)">
              <rect x="0" y="0" width="120" height="4" fill="#ffffff" />
              <rect x="60" y="0" width="60" height="4" fill="#006688" />
              <text x="0" y="-5" fill="#ffffff" fontFamily="JetBrains Mono" fontSize="9">
                0
              </text>
              <text x="60" y="-5" fill="#ffffff" fontFamily="JetBrains Mono" fontSize="9">
                2.5 km
              </text>
              <text x="120" y="-5" fill="#ffffff" fontFamily="JetBrains Mono" fontSize="9">
                5 km
              </text>
            </g>
          </svg>
        </div>

        {/* Zoom / Recenter Controls */}
        <div className="absolute top-4 left-4 flex flex-col gap-1 bg-surface-container-lowest/90 backdrop-blur-md p-1 rounded-xl shadow-md z-10">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            title="Acercar"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            title="Alejar"
          >
            <span className="material-symbols-outlined text-[18px]">remove</span>
          </button>
          <div className="w-full h-px bg-outline-variant/30 my-0.5" />
          <button
            type="button"
            onClick={() => {
              handleNodeSelect('CS-002');
              setZoom(1.25);
              setPan({ x: 140, y: 10 });
            }}
            className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            title="Centrar en Alerta SOS"
          >
            <span className="material-symbols-outlined text-error text-[18px]">
              filter_center_focus
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors cursor-pointer"
            title="Ver Malla Completa"
          >
            <span className="material-symbols-outlined text-[18px]">crop_free</span>
          </button>
        </div>

        {/* Floating Top Tactical Banner */}
        <div className="absolute top-4 left-20 right-4 xl:right-[430px] hidden md:flex items-center justify-between px-4 py-2 bg-primary/90 backdrop-blur-md rounded-xl shadow-md z-10 text-on-primary">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-error" />
            </span>
            <span className="text-[12px] font-semibold">
              ENLACE ACTIVO DE TRANSMISIÓN DE SOCORRO
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
            <span className="text-secondary-fixed">PAQUETE ID: #SOS-915-0842</span>
            <span className="text-tertiary-fixed">SNR: +8.5 dB</span>
            <span className="text-on-primary-container">PÉRDIDAS: 0%</span>
          </div>
        </div>

        {/* 3. Floating Right Inspection Panel */}
        <div
          className={`absolute top-4 right-4 bottom-4 w-[calc(100%-2rem)] sm:w-[390px] bg-surface-container-lowest/95 backdrop-blur-xl rounded-xl shadow-2xl flex flex-col z-20 overflow-hidden border-2 ${
            isCritical ? 'border-error' : 'border-secondary'
          }`}
        >
          <div
            className={`p-4 flex items-start justify-between ${
              isCritical ? 'bg-error text-on-error' : 'bg-primary text-on-primary'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-sm ${
                  isCritical ? 'bg-white text-error' : 'bg-secondary text-on-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">
                  {isCritical ? 'sos' : 'sensors'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold leading-tight">
                  {inspectedNode.type} {inspectedNode.id}
                </span>
                <span className="text-[11px] text-white/90">{inspectedNode.gpsLabel}</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-white/20 font-mono text-[11px] font-semibold uppercase">
              {inspectedNode.status === 'Alerta SOS' ? 'PÁNICO' : inspectedNode.status}
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-3">
            {inspectedNode.status === 'Alerta SOS' && (
              <div className="flex items-center justify-between p-2.5 rounded bg-error-container/40 text-on-error-container">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[20px] text-error">alarm_on</span>
                  <span className="text-[12px] font-bold">Activado hace: 6 min 12 seg</span>
                </div>
                <span className="font-mono text-[11px] text-error font-semibold">14:28:44 UTC</span>
              </div>
            )}

            {/* Geolocation */}
            <div className="bg-surface-container p-3 rounded space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Geolocalización GPS
                </span>
                <span className="font-mono text-[11px] text-secondary font-bold">
                  Fix 3D (8 Sats)
                </span>
              </div>
              <div className="font-mono text-[13px] text-primary font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  location_on
                </span>
                <span>{inspectedNode.coords}</span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant text-[12px]">
                <span>
                  Altitud: <strong className="text-on-surface">{inspectedNode.altitude}</strong>
                </span>
                <span>
                  Precisión: <strong className="text-on-surface">± 2.4 m</strong>
                </span>
              </div>
            </div>

            {/* RF Matrix */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                Telemetría de Enlace RF LoRa
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-surface-container rounded flex flex-col">
                  <span className="text-[11px] text-on-surface-variant">Frecuencia Base</span>
                  <span className="font-mono text-[13px] text-primary font-bold">915.0 MHz</span>
                </div>
                <div className="p-2 bg-surface-container rounded flex flex-col">
                  <span className="text-[11px] text-on-surface-variant">Spreading Factor</span>
                  <span className="font-mono text-[13px] text-primary font-bold">
                    SF10 (BW 125k)
                  </span>
                </div>
                <div className="p-2 bg-surface-container rounded flex flex-col">
                  <span className="text-[11px] text-on-surface-variant">Potencia TX</span>
                  <span className="font-mono text-[13px] text-primary font-bold">
                    20 dBm (100mW)
                  </span>
                </div>
                <div className="p-2 bg-surface-container rounded flex flex-col">
                  <span className="text-[11px] text-on-surface-variant">RSSI Inmediato</span>
                  <span
                    className={`font-mono text-[13px] font-bold ${
                      isCritical ? 'text-error' : 'text-tertiary-container'
                    }`}
                  >
                    {inspectedNode.rssi} dBm
                  </span>
                </div>
              </div>
            </div>

            {/* Battery */}
            <div className="p-3 bg-surface-container rounded space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-on-surface-variant">
                  Batería Litio LiPo 3.7V
                </span>
                <div className="flex items-center gap-1 text-tertiary-container font-mono text-[11px] font-bold">
                  <span className="material-symbols-outlined text-[16px]">solar_power</span>
                  <span>Panel OK ({inspectedNode.batteryPct}%)</span>
                </div>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    inspectedNode.batteryPct < 25 ? 'bg-error' : 'bg-tertiary-container'
                  }`}
                  style={{ width: `${inspectedNode.batteryPct}%` }}
                />
              </div>
              <div className="flex justify-between font-mono text-[11px] text-on-surface-variant">
                <span>Voltaje: {inspectedNode.voltage}</span>
                <span>Consumo TX: 112 mA</span>
              </div>
            </div>

            {/* Mesh Relay Sequence */}
            <div className="p-3 rounded bg-surface-container space-y-1.5">
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                Secuencia de Relevos Mesh
              </span>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex items-center justify-between text-on-surface">
                  <span>
                    <strong className="text-error">01.</strong> CS-002 [Origen]
                  </span>
                  <span className="text-outline">0 ms</span>
                </div>
                <div className="flex items-center justify-between text-on-surface">
                  <span>
                    <strong>02.</strong> CS-005 [Repetidor C. Alto]
                  </span>
                  <span className="text-outline">+120 ms</span>
                </div>
                <div className="flex items-center justify-between text-on-surface">
                  <span>
                    <strong>03.</strong> CS-001 [Repetidor Mirador]
                  </span>
                  <span className="text-outline">+98 ms</span>
                </div>
                <div className="flex items-center justify-between text-secondary font-bold">
                  <span>
                    <strong>04.</strong> GW-Central [Base Alfa]
                  </span>
                  <span>Total: 324 ms</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-surface-container-lowest shadow-[0_-4px_12px_rgba(0,0,0,0.05)] flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoom(1.25);
                  showToast('center_focus_strong', `Vista centrada en nodo ${inspectedNode.id}.`);
                }}
                className="px-2 py-2 rounded bg-surface-container hover:bg-surface-container-high text-primary text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
                <span>Centrar Vista</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    'mark_email_read',
                    `Paquete ACK LoRa transmitido a ${inspectedNode.id} (baliza confirmada).`
                  )
                }
                className="px-2 py-2 rounded bg-secondary text-on-secondary hover:bg-primary-container text-[12px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">mark_email_read</span>
                <span>Enviar ACK LoRa</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigateToOps('gestion-de-incidentes')}
              className="w-full py-2.5 rounded bg-error text-on-error text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#93000a] transition-all shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">local_police</span>
              <span>Despachar Patrulla Terrestre</span>
            </button>
          </div>
        </div>

        {/* 4. Floating Accessible Legend */}
        <div className="absolute bottom-4 left-4 bg-primary/95 backdrop-blur-md text-on-primary p-3 rounded-xl shadow-xl z-10 max-w-sm hidden lg:block">
          <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary-fixed text-[18px]">map</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-fixed">
                Simbología Táctica
              </span>
            </div>
            <span className="font-mono text-[10px] text-white/50">MALLA LoRa</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded bg-primary-container text-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[13px]">cell_tower</span>
              </div>
              <span className="text-white/90">Gateway Central</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-error text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[13px]">emergency</span>
              </div>
              <span className="text-white/90">Nodo SOS Activo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-tertiary-container text-tertiary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[13px]">check_circle</span>
              </div>
              <span className="text-white/90">Nodo Operativo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-[#f2b84b]/20 text-[#f2b84b] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[13px]">battery_alert</span>
              </div>
              <span className="text-white/90">Batería &lt; 20%</span>
            </div>
            <div className="flex items-center gap-1.5 col-span-2 pt-0.5">
              <div className="w-7 h-1.5 rounded-full bg-gradient-to-r from-error via-secondary-fixed to-tertiary-fixed shrink-0" />
              <span className="text-white/90">Vector Mesh de Salto Activo (120-300 ms)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Tactical Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Nivel de Ruido Espectral
            </span>
            <span className="text-[20px] font-semibold text-primary mt-0.5 font-mono tabular-nums">
              -116 dBm
            </span>
            <span className="text-[12px] text-tertiary-container mt-0.5 font-semibold">
              Canal 915 MHz Limpio
            </span>
          </div>
          <div className="p-2.5 rounded-full bg-surface-container text-secondary">
            <span className="material-symbols-outlined text-[24px]">graphic_eq</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Tasa de Entrega de Paquetes
            </span>
            <span className="text-[20px] font-semibold text-primary mt-0.5 font-mono tabular-nums">
              99.4 %
            </span>
            <span className="text-[12px] text-on-surface-variant mt-0.5">Ventana de 60 minutos</span>
          </div>
          <div className="p-2.5 rounded-full bg-surface-container text-tertiary-container">
            <span className="material-symbols-outlined text-[24px]">network_check</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-center justify-between border border-outline-variant/15">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Unidades de Respuesta en Zona
            </span>
            <span className="text-[20px] font-semibold text-primary mt-0.5 font-mono tabular-nums">
              03 Móviles
            </span>
            <span className="text-[12px] text-error mt-0.5 font-semibold">
              Patrulla Alfa-2 a 3.4 km de CS-002
            </span>
          </div>
          <div className="p-2.5 rounded-full bg-error-container text-error">
            <span className="material-symbols-outlined text-[24px]">nature_people</span>
          </div>
        </div>
      </div>
    </div>
  );
};
