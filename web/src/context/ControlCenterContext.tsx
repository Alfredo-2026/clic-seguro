import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ALL_INITIAL_NODES,
  INITIAL_CONFIG,
  INITIAL_INCIDENT,
  INITIAL_LIVE_LOGS,
  INITIAL_OPERATORS,
} from '../data/networkSeed';
import {
  ActiveIncident,
  LiveLogEntry,
  LoRaNode,
  NavRoute,
  OperatorUser,
  SystemConfig,
} from '../types/clicSeguro';

interface ToastState {
  id: number;
  message: string;
  icon: string;
  variant?: 'default' | 'error' | 'success';
}

interface ControlCenterContextValue {
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  nodes: LoRaNode[];
  incident: ActiveIncident;
  liveLogs: LiveLogEntry[];
  operators: OperatorUser[];
  config: SystemConfig;
  setConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  highContrast: boolean;
  toggleHighContrast: () => void;
  alarmActive: boolean;
  toggleAlarm: () => void;
  simulationDrillOpen: boolean;
  setSimulationDrillOpen: (open: boolean) => void;
  rssiModalOpen: boolean;
  setRssiModalOpen: (open: boolean) => void;
  inspectedNodeId: string | null;
  openNodeDrawer: (nodeId: string) => void;
  closeNodeDrawer: () => void;
  selectedMapNodeId: string;
  setSelectedMapNodeId: (nodeId: string) => void;
  focusNodeOnMap: (nodeId: string) => void;
  pingNode: (nodeId: string) => void;
  pingAllNodes: () => void;
  restartNode: (nodeId: string) => void;
  otaUpdateNode: (nodeId: string) => void;
  createMaintenanceOrder: (nodeId: string) => void;
  syncRtcBroadcast: () => void;
  testAcousticSiren: () => void;
  triggerStrobePing: () => void;
  transmitVhfPosition: () => void;
  addIncidentLogEntry: (description: string, nextStep?: 3 | 4 | 5) => void;
  closeIncidentWithPin: (pin: string) => boolean;
  triggerSosDrill: (nodeId?: string) => void;
  toggleOperatorStatus: (operatorId: string) => void;
  toast: ToastState | null;
  showToast: (message: string, icon?: string, variant?: 'default' | 'error' | 'success') => void;
  isLocked: boolean;
  lockSession: () => void;
  unlockSession: () => void;
}

const ControlCenterContext = createContext<ControlCenterContextValue | null>(null);

function formatNowShort(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatNowFull(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function playBeepTone(freq = 880, durationMs = 180) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // Ignore audio context restrictions if blocked by browser policy
  }
}

export const ControlCenterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeRoute, setActiveRoute] = useState<NavRoute>('inicio-dashboard');
  const [nodes, setNodes] = useState<LoRaNode[]>(ALL_INITIAL_NODES);
  const [incident, setIncident] = useState<ActiveIncident>(INITIAL_INCIDENT);
  const [liveLogs, setLiveLogs] = useState<LiveLogEntry[]>(INITIAL_LIVE_LOGS);
  const [operators, setOperators] = useState<OperatorUser[]>(INITIAL_OPERATORS);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_CONFIG);
  const [highContrast, setHighContrast] = useState(false);
  const [alarmActive, setAlarmActive] = useState(true);
  const [simulationDrillOpen, setSimulationDrillOpen] = useState(false);
  const [rssiModalOpen, setRssiModalOpen] = useState(false);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [selectedMapNodeId, setSelectedMapNodeId] = useState<string>('CS-002');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const showToast = useCallback(
    (message: string, icon = 'check_circle', variant: 'default' | 'error' | 'success' = 'default') => {
      const id = Date.now();
      setToast({ id, message, icon, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3600);
    },
    []
  );

  // Sync High Contrast class on root HTML
  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  // Live 1-second timer for active incident
  useEffect(() => {
    if (incident.closed) return;
    const timer = window.setInterval(() => {
      setIncident((prev) =>
        prev.closed ? prev : { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [incident.closed]);

  // Keyboard shortcut: Space + S (when not typing in inputs) opens Quick Panic Drill modal
  useEffect(() => {
    let spaceHeld = false;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInput) return;

      if (e.code === 'Space') {
        spaceHeld = true;
      } else if (spaceHeld && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSimulationDrillOpen(true);
      } else if (e.key === 'Escape') {
        setInspectedNodeId(null);
        setSimulationDrillOpen(false);
        setRssiModalOpen(false);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spaceHeld = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const appendLiveLog = useCallback((entry: Omit<LiveLogEntry, 'id' | 'time'>) => {
    const newEntry: LiveLogEntry = {
      ...entry,
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: formatNowShort(),
    };
    setLiveLogs((prev) => [newEntry, ...prev]);
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => {
      const next = !prev;
      showToast(
        next ? 'Modo Alto Contraste (A11y) activado' : 'Modo Alto Contraste desactivado',
        'contrast'
      );
      return next;
    });
  }, [showToast]);

  const toggleAlarm = useCallback(() => {
    setAlarmActive((prev) => {
      const next = !prev;
      if (next) playBeepTone(780, 150);
      showToast(
        next ? 'Alarma sonora de consola activada' : 'Alarma sonora silenciada temporalmente',
        next ? 'volume_up' : 'volume_off'
      );
      return next;
    });
  }, [showToast]);

  const openNodeDrawer = useCallback((nodeId: string) => {
    setInspectedNodeId(nodeId);
  }, []);

  const closeNodeDrawer = useCallback(() => {
    setInspectedNodeId(null);
  }, []);

  const focusNodeOnMap = useCallback((nodeId: string) => {
    setSelectedMapNodeId(nodeId);
    setActiveRoute('mapa-de-cobertura');
  }, []);

  const pingNode = useCallback(
    (nodeId: string) => {
      showToast(`Enviando paquete LoRa PING hacia nodo ${nodeId}...`, 'radar');
      window.setTimeout(() => {
        const target = nodes.find((n) => n.id === nodeId);
        if (!target) return;
        const isOffline = target.status === 'sin-comunicacion';
        const nowTime = formatNowFull().split(' ')[0];

        setNodes((prev) =>
          prev.map((n) => {
            if (n.id !== nodeId) return n;
            const logLine = isOffline
              ? `>> PING_TIMEOUT CH:915.2MHz NO_ACK_RECEIVED`
              : `>> PING_ACK RSSI:${n.rssiDbm}dBm SNR:+${n.snrDb}dB`;
            return {
              ...n,
              lastSeenRelative: isOffline ? n.lastSeenRelative : 'Ahora mismo',
              packetsTxRx: isOffline ? n.packetsTxRx : n.packetsTxRx + 1,
              packetLogs: [
                {
                  timestamp: nowTime,
                  direction: isOffline ? 'downlink' : 'uplink',
                  message: logLine,
                },
                ...n.packetLogs.slice(0, 8),
              ],
            };
          })
        );

        if (isOffline) {
          showToast(
            `Sin respuesta de ${nodeId}: Timeout RF en banda 915 MHz`,
            'signal_wifi_off',
            'error'
          );
        } else {
          showToast(
            `Respuesta recibida de ${nodeId}: RSSI ${target.rssiDbm} dBm, SNR +${target.snrDb} dB`,
            'wifi_channel',
            'success'
          );
        }
      }, 900);
    },
    [nodes, showToast]
  );

  const pingAllNodes = useCallback(() => {
    showToast('Ejecutando barrido LoRa PING general sobre 28 dispositivos...', 'sensors');
    window.setTimeout(() => {
      const onlineCount = nodes.filter((n) => n.status !== 'sin-comunicacion').length;
      appendLiveLog({
        category: 'gateway',
        title: 'Barrido General de Red',
        nodeId: 'Gateway Central',
        description: `Ping masivo completado: ${onlineCount}/28 nodos respondieron en ventana SF10.`,
        metaLeft: 'Banda: 915 MHz',
        metaCenter: `Tasa éxito: ${Math.round((onlineCount / nodes.length) * 100)}%`,
        metaRight: '0 colisiones',
      });
      showToast(
        `Barrido completo: ${onlineCount} de ${nodes.length} nodos respondieron OK`,
        'verified',
        'success'
      );
    }, 1100);
  }, [appendLiveLog, nodes, showToast]);

  const restartNode = useCallback(
    (nodeId: string) => {
      showToast(`Comando REBOOT_ESP32 enviado a ${nodeId}`, 'restart_alt');
      appendLiveLog({
        category: 'comando',
        title: 'Reinicio Remoto ESP32',
        nodeId: `Nodo ${nodeId}`,
        description: `Se envió trama de reinicio controlado por downlink LoRa al microcontrolador.`,
        metaLeft: 'Op. Valeria Morales',
        metaCenter: 'Downlink ACK',
        metaRight: 'Reconexión ~8s',
      });
    },
    [appendLiveLog, showToast]
  );

  const otaUpdateNode = useCallback(
    (nodeId: string) => {
      showToast(`Iniciando verificación OTA LoRa para ${nodeId}...`, 'system_update_alt');
      appendLiveLog({
        category: 'comando',
        title: 'Verificación Firmware OTA',
        nodeId: `Nodo ${nodeId}`,
        description: `Sincronización de hash SHA-256 completada; firmware vigente sin parches pendientes.`,
        metaLeft: 'Versión: v2.1-sec',
        metaCenter: 'Integridad OK',
        metaRight: 'CRC32 Validado',
      });
    },
    [appendLiveLog, showToast]
  );

  const createMaintenanceOrder = useCallback(
    (nodeId: string) => {
      showToast(`Orden de mantención generada para ${nodeId} (Móvil 04)`, 'build', 'success');
      appendLiveLog({
        category: 'comando',
        title: 'Orden de Visita Técnica',
        nodeId: `Nodo ${nodeId}`,
        description: `Ticket de inspección en terreno asignado a Guardaparque Tomás Alarcón (Móvil 04).`,
        metaLeft: 'Prioridad: Alta',
        metaCenter: 'Equipo: LiFePO4 + Antena',
        metaRight: 'Ticket #MNT-409',
      });
    },
    [appendLiveLog, showToast]
  );

  const syncRtcBroadcast = useCallback(() => {
    showToast('Baliza Broadcast RTC sincronizada en los 28 nodos (NTP/GPS)', 'cell_merge', 'success');
    appendLiveLog({
      category: 'gateway',
      title: 'Sincronización RTC Broadcast',
      nodeId: 'Todos los Nodos',
      description: 'Trama TIME_SYNC_COMMAND emitida en frecuencia 915.0 MHz para alineación horaria.',
      metaLeft: 'Deriva máx: <12ms',
      metaCenter: 'GPS Lock: 11 sat.',
      metaRight: 'Broadcast OK',
    });
  }, [appendLiveLog, showToast]);

  const testAcousticSiren = useCallback(() => {
    if (alarmActive) {
      playBeepTone(880, 220);
      window.setTimeout(() => playBeepTone(1046, 220), 250);
    }
    showToast('Prueba de sirena acústica 110 dB ejecutada en consola y base', 'campaign');
    appendLiveLog({
      category: 'comando',
      title: 'Prueba Acústica de Sirena',
      nodeId: 'Consola Central',
      description: 'Verificación de alerta sonora 110 dB ejecutada manualmente por operadora.',
      metaLeft: alarmActive ? 'Audio: Activo' : 'Audio: Silenciado',
      metaCenter: 'Duración: 2s',
      metaRight: 'Test OK',
    });
  }, [alarmActive, appendLiveLog, showToast]);

  const triggerStrobePing = useCallback(() => {
    setIncident((prev) => ({
      ...prev,
      strobeActive: true,
      actionLogs: [
        ...prev.actionLogs,
        {
          id: `inc-log-${Date.now()}`,
          time: formatNowFull(),
          author: 'Comando Remoto',
          description: `Pulso estroboscópico de alta intensidad activado en ${prev.nodeId} por ${config.strobeDurationSec}s vía LoRa (SF10 / 915MHz).`,
          isUrgent: true,
        },
      ],
    }));
    showToast(
      `Pulso estroboscópico enviado a ${incident.nodeId} por ${config.strobeDurationSec}s`,
      'flash_on',
      'success'
    );
  }, [config.strobeDurationSec, incident.nodeId, showToast]);

  const transmitVhfPosition = useCallback(() => {
    setIncident((prev) => ({
      ...prev,
      vhfTransmitted: true,
      lastRadioContact: 'Ahora mismo',
      actionLogs: [
        ...prev.actionLogs,
        {
          id: `inc-log-${Date.now()}`,
          time: formatNowFull(),
          author: 'Op. Valeria Morales',
          description: `Coordenadas GPS (${prev.coordinates}) y ruta de acceso retransmitidas por radio ${prev.brigadeChannel} a ${prev.brigadeName}.`,
        },
      ],
    }));
    showToast(`Posición GPS transmitida a ${incident.brigadeChannel}`, 'share_location', 'success');
  }, [incident.brigadeChannel, showToast]);

  const addIncidentLogEntry = useCallback(
    (description: string, nextStep?: 3 | 4 | 5) => {
      const trimmed = description.trim();
      if (!trimmed) {
        showToast('Ingrese una observación antes de registrar', 'error', 'error');
        return;
      }
      setIncident((prev) => {
        const updatedStep = nextStep ?? prev.currentStep;
        const statusMap: Record<number, string> = {
          1: 'Alerta Recibida',
          2: 'Alerta Revisada',
          3: 'Despacho en Tránsito',
          4: 'Contacto en Sitio',
          5: 'Registro Cerrado',
        };
        return {
          ...prev,
          currentStep: updatedStep,
          statusLabel: statusMap[updatedStep] || prev.statusLabel,
          actionLogs: [
            ...prev.actionLogs,
            {
              id: `inc-log-${Date.now()}`,
              time: formatNowFull(),
              author: 'Op. Valeria Morales',
              description: trimmed,
            },
          ],
        };
      });
      appendLiveLog({
        category: 'comando',
        title: `Actualización #${incident.id}`,
        nodeId: `Nodo ${incident.nodeId}`,
        description: trimmed,
        metaLeft: 'Op. Valeria Morales',
        metaCenter: `Fase ${nextStep ?? incident.currentStep}/5`,
        metaRight: 'Bitácora Oficial',
      });
      showToast(`Entrada guardada en el historial oficial de #${incident.id}`, 'add_task', 'success');
    },
    [appendLiveLog, incident.currentStep, incident.id, incident.nodeId, showToast]
  );

  const closeIncidentWithPin = useCallback(
    (pin: string): boolean => {
      if (pin.trim() !== '1234' && pin.trim().toUpperCase() !== 'SOS') {
        showToast('Clave de supervisor inválida (use 1234 para entorno capacitación)', 'lock', 'error');
        return false;
      }
      setIncident((prev) => ({
        ...prev,
        currentStep: 5,
        statusLabel: 'Registro Cerrado',
        closed: true,
        strobeActive: false,
        sirenActive: false,
        actionLogs: [
          ...prev.actionLogs,
          {
            id: `inc-log-${Date.now()}`,
            time: formatNowFull(),
            author: 'Op. Valeria Morales (Supervisor)',
            description:
              'Incidente cerrado y archivado en minuta técnica oficial. Nodo restaurado a vigilancia nominal.',
          },
        ],
      }));
      setNodes((prev) =>
        prev.map((n) => (n.id === incident.nodeId ? { ...n, status: 'activos' } : n))
      );
      appendLiveLog({
        category: 'gateway',
        title: `Cierre de Incidente #${incident.id}`,
        nodeId: `Nodo ${incident.nodeId}`,
        description: 'Emergencia finalizada y nodo retornado a monitoreo nominal.',
        metaLeft: 'Estado: Cerrado',
        metaCenter: 'Minuta Archivada',
        metaRight: '100% Verificado',
      });
      showToast(`Incidente #${incident.id} finalizado y cerrado con éxito`, 'verified_user', 'success');
      return true;
    },
    [appendLiveLog, incident.id, incident.nodeId, showToast]
  );

  const triggerSosDrill = useCallback(
    (nodeId = 'CS-002') => {
      const target = nodes.find((n) => n.id === nodeId) || nodes[0];
      if (alarmActive) {
        playBeepTone(920, 240);
      }
      setNodes((prev) =>
        prev.map((n) => (n.id === target.id ? { ...n, status: 'sos' } : n))
      );
      setIncident({
        ...INITIAL_INCIDENT,
        id: `INC-2025-00${Math.floor(43 + Math.random() * 50)}`,
        alertCode: `ALT-000${Math.floor(2 + Math.random() * 7)}`,
        nodeId: target.id,
        nodeName: target.name,
        sector: target.sector,
        coordinates: target.coordinates,
        triggeredAt: formatNowFull(),
        elapsedSeconds: 1,
        currentStep: 2,
        statusLabel: 'Alerta Activa (Simulacro)',
        closed: false,
        actionLogs: [
          {
            id: `sim-1-${Date.now()}`,
            time: formatNowFull(),
            author: 'Sistema / Simulacro LoRa',
            description: `Activación SOS de entrenamiento disparada desde ${target.id} (${target.name}). Protocolo en evaluación.`,
            isUrgent: true,
          },
        ],
      });
      appendLiveLog({
        category: 'sos',
        title: 'SIMULACRO SOS ACTIVADO',
        nodeId: `Nodo ${target.id}`,
        description: `Prueba de emergencia activada en ${target.name} para entrenamiento de brigada.`,
        metaLeft: `RSSI: ${target.rssiDbm} dBm`,
        metaCenter: `SNR: +${target.snrDb} dB`,
        metaRight: 'Modo Simulacro',
      });
      setSimulationDrillOpen(false);
      setSelectedMapNodeId(target.id);
      showToast(`Simulacro SOS activado en ${target.id} (${target.name})`, 'e911_emergency', 'error');
    },
    [alarmActive, appendLiveLog, nodes, showToast]
  );

  const toggleOperatorStatus = useCallback(
    (operatorId: string) => {
      const cycle: OperatorUser['status'][] = [
        'En Turno',
        'En Terreno',
        'Disponible',
        'Descanso',
      ];
      setOperators((prev) =>
        prev.map((op) => {
          if (op.id !== operatorId) return op;
          const nextIdx = (cycle.indexOf(op.status) + 1) % cycle.length;
          const nextStatus = cycle[nextIdx];
          showToast(`${op.name} actualizado a: ${nextStatus}`, 'badge');
          return { ...op, status: nextStatus };
        })
      );
    },
    [showToast]
  );

  return (
    <ControlCenterContext.Provider
      value={{
        activeRoute,
        setActiveRoute,
        nodes,
        incident,
        liveLogs,
        operators,
        config,
        setConfig,
        highContrast,
        toggleHighContrast,
        alarmActive,
        toggleAlarm,
        simulationDrillOpen,
        setSimulationDrillOpen,
        rssiModalOpen,
        setRssiModalOpen,
        inspectedNodeId,
        openNodeDrawer,
        closeNodeDrawer,
        selectedMapNodeId,
        setSelectedMapNodeId,
        focusNodeOnMap,
        pingNode,
        pingAllNodes,
        restartNode,
        otaUpdateNode,
        createMaintenanceOrder,
        syncRtcBroadcast,
        testAcousticSiren,
        triggerStrobePing,
        transmitVhfPosition,
        addIncidentLogEntry,
        closeIncidentWithPin,
        triggerSosDrill,
        toggleOperatorStatus,
        toast,
        showToast,
        isLocked,
        lockSession: () => setIsLocked(true),
        unlockSession: () => {
          setIsLocked(false);
          showToast('Sesión reanudada: Op. Valeria Morales', 'verified_user', 'success');
        },
      }}
    >
      {children}
    </ControlCenterContext.Provider>
  );
};

export function useControlCenter() {
  const ctx = useContext(ControlCenterContext);
  if (!ctx) {
    throw new Error('useControlCenter must be used inside ControlCenterProvider');
  }
  return ctx;
}
