import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  AppNotification,
  AppWorkspace,
  ClientOrganization,
  CrmRoute,
  DispatchTimelineEntry,
  EmergencyAlert,
  FeedbackEntry,
  FieldVisitRecord,
  LoRaNode,
  LoRaPacketLog,
  OpsRoute,
  PreventiveSchedule,
  ServiceTicket,
} from '../types';
import {
  INITIAL_DISPATCH_TIMELINE,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_FEEDBACK,
  INITIAL_FIELD_VISITS,
  INITIAL_LORA_NODES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PACKET_LOGS,
  INITIAL_PREVENTIVE_SCHEDULES,
  INITIAL_SERVICE_TICKETS,
} from '../data/clicSeguroData';

interface ToastState {
  id: number;
  icon: string;
  message: string;
  tone?: 'default' | 'error' | 'success';
}

interface AppContextValue {
  workspace: AppWorkspace;
  opsRoute: OpsRoute;
  crmRoute: CrmRoute;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  navigateToOps: (route: OpsRoute) => void;
  navigateToCrm: (route: CrmRoute) => void;

  // Ops Data
  nodes: LoRaNode[];
  selectedNodeId: string;
  setSelectedNodeId: (id: string) => void;
  addNode: (node: LoRaNode) => void;
  updateNode: (id: string, patch: Partial<LoRaNode>) => void;
  appendNodeSyslog: (nodeId: string, level: 'info' | 'warn' | 'error' | 'tx', msg: string) => void;

  packetLogs: LoRaPacketLog[];
  addPacketLog: (log: LoRaPacketLog) => void;

  alerts: EmergencyAlert[];
  activeAlertId: string;
  setActiveAlertId: (id: string) => void;
  advanceAlertPhase: (alertId: string, phase: number) => void;
  escalateAlertTo911: (alertId: string) => void;
  archiveAlert: (alertId: string, resolution: string) => void;

  dispatchTimeline: DispatchTimelineEntry[];
  addDispatchLog: (entry: Omit<DispatchTimelineEntry, 'id'>) => void;

  // CRM Data
  organizations: ClientOrganization[];
  selectedOrgId: string;
  setSelectedOrgId: (id: string) => void;
  addOrganization: (org: ClientOrganization) => void;
  updateOrganization: (id: string, patch: Partial<ClientOrganization>) => void;

  tickets: ServiceTicket[];
  selectedTicketId: string;
  setSelectedTicketId: (id: string) => void;
  addTicket: (ticket: ServiceTicket) => void;
  addTicketComment: (ticketId: string, text: string, newStatus: ServiceTicket['status']) => void;

  feedbacks: FeedbackEntry[];
  addFeedback: (fb: FeedbackEntry) => void;
  schedules: PreventiveSchedule[];
  addSchedule: (s: PreventiveSchedule) => void;
  fieldVisits: FieldVisitRecord[];
  addFieldVisit: (v: FieldVisitRecord) => void;

  notifications: AppNotification[];
  markAllNotificationsRead: () => void;

  toast: ToastState | null;
  showToast: (icon: string, message: string, tone?: 'default' | 'error' | 'success') => void;
  downloadCsv: (filename: string, headers: string[], rows: (string | number)[][]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workspace, setWorkspace] = useState<AppWorkspace>('ops');
  const [opsRoute, setOpsRoute] = useState<OpsRoute>('dashboard-principal');
  const [crmRoute, setCrmRoute] = useState<CrmRoute>('resumen-crm');
  const [highContrast, setHighContrast] = useState(false);

  const [nodes, setNodes] = useState<LoRaNode[]>(INITIAL_LORA_NODES);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('CS-003');
  const [packetLogs, setPacketLogs] = useState<LoRaPacketLog[]>(INITIAL_PACKET_LOGS);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(INITIAL_EMERGENCY_ALERTS);
  const [activeAlertId, setActiveAlertId] = useState<string>('#ALT-0001');
  const [dispatchTimeline, setDispatchTimeline] = useState<DispatchTimelineEntry[]>(
    INITIAL_DISPATCH_TIMELINE
  );

  const [organizations, setOrganizations] = useState<ClientOrganization[]>(INITIAL_ORGANIZATIONS);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('sierra-verde');
  const [tickets, setTickets] = useState<ServiceTicket[]>(INITIAL_SERVICE_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('INC-2025-0142');
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>(INITIAL_FEEDBACK);
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>(INITIAL_PREVENTIVE_SCHEDULES);
  const [fieldVisits, setFieldVisits] = useState<FieldVisitRecord[]>(INITIAL_FIELD_VISITS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (icon: string, message: string, tone: 'default' | 'error' | 'success' = 'default') => {
      const id = Date.now();
      setToast({ id, icon, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4000);
    },
    []
  );

  const navigateToOps = useCallback((route: OpsRoute) => {
    setWorkspace('ops');
    setOpsRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToCrm = useCallback((route: CrmRoute) => {
    setWorkspace('crm');
    setCrmRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addNode = useCallback((node: LoRaNode) => {
    setNodes((prev) => [node, ...prev]);
  }, []);

  const updateNode = useCallback((id: string, patch: Partial<LoRaNode>) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }, []);

  const appendNodeSyslog = useCallback(
    (nodeId: string, level: 'info' | 'warn' | 'error' | 'tx', msg: string) => {
      const now = new Date();
      const time = now.toTimeString().slice(0, 8);
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId
            ? { ...n, syslog: [...n.syslog, { time, level, msg }] }
            : n
        )
      );
    },
    []
  );

  const addPacketLog = useCallback((log: LoRaPacketLog) => {
    setPacketLogs((prev) => [log, ...prev]);
  }, []);

  const addDispatchLog = useCallback((entry: Omit<DispatchTimelineEntry, 'id'>) => {
    setDispatchTimeline((prev) => [
      ...prev,
      { ...entry, id: `dt-${Date.now()}` },
    ]);
  }, []);

  const advanceAlertPhase = useCallback(
    (alertId: string, phase: number) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, currentPhase: phase } : a))
      );
      showToast('alt_route', `Protocolo actualizado a Fase ${phase} de 5.`);
    },
    [showToast]
  );

  const escalateAlertTo911 = useCallback(
    (alertId: string) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, escalatedTo911: true } : a))
      );
      addDispatchLog({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        tag: 'Escalamiento 911',
        title: 'Telemetría LoRa y coordenadas GNSS transmitidas al Centro 911 Provincial.',
        detail: 'Enlace API REST cifrado TLS 1.3 confirmado con sala de despacho regional.',
        variant: 'secondary',
      });
      showToast('cell_tower', 'Alerta y telemetría LoRa transmitida con éxito al 911 Provincial.');
    },
    [addDispatchLog, showToast]
  );

  const archiveAlert = useCallback(
    (alertId: string, resolution: string) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId ? { ...a, status: 'Archivada', currentPhase: 5 } : a
        )
      );
      addDispatchLog({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        tag: 'Cierre Oficial',
        title: `Expediente cerrado y archivado: ${resolution}`,
        detail: 'Botón físico rearmado en reposo y parte médico anexado bajo protocolo ISO 9241.',
        variant: 'tertiary',
      });
      showToast('check_circle', `Expediente ${alertId} cerrado y archivado oficialmente.`, 'success');
    },
    [addDispatchLog, showToast]
  );

  const addOrganization = useCallback((org: ClientOrganization) => {
    setOrganizations((prev) => [org, ...prev]);
    setSelectedOrgId(org.id);
  }, []);

  const updateOrganization = useCallback((id: string, patch: Partial<ClientOrganization>) => {
    setOrganizations((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const addTicket = useCallback((ticket: ServiceTicket) => {
    setTickets((prev) => [ticket, ...prev]);
    setSelectedTicketId(ticket.id);
  }, []);

  const addTicketComment = useCallback(
    (ticketId: string, text: string, newStatus: ServiceTicket['status']) => {
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: newStatus,
                logs: [
                  ...t.logs,
                  {
                    time,
                    badge: newStatus,
                    text,
                    variant: 'secondary',
                  },
                ],
              }
            : t
        )
      );
      showToast('send', `Actualización guardada en ${ticketId} y notificada al cliente.`);
    },
    [showToast]
  );

  const addFeedback = useCallback((fb: FeedbackEntry) => {
    setFeedbacks((prev) => [fb, ...prev]);
  }, []);

  const addSchedule = useCallback((s: PreventiveSchedule) => {
    setSchedules((prev) => [s, ...prev]);
  }, []);

  const addFieldVisit = useCallback((v: FieldVisitRecord) => {
    setFieldVisits((prev) => [v, ...prev]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const downloadCsv = useCallback(
    (filename: string, headers: string[], rows: (string | number)[][]) => {
      const escape = (val: string | number) => {
        const s = String(val ?? '');
        return `"${s.replace(/"/g, '""')}"`;
      };
      const csvContent = [
        headers.map(escape).join(','),
        ...rows.map((r) => r.map(escape).join(',')),
      ].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('download', `Archivo ${filename} exportado correctamente.`);
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        workspace,
        opsRoute,
        crmRoute,
        highContrast,
        setHighContrast,
        navigateToOps,
        navigateToCrm,
        nodes,
        selectedNodeId,
        setSelectedNodeId,
        addNode,
        updateNode,
        appendNodeSyslog,
        packetLogs,
        addPacketLog,
        alerts,
        activeAlertId,
        setActiveAlertId,
        advanceAlertPhase,
        escalateAlertTo911,
        archiveAlert,
        dispatchTimeline,
        addDispatchLog,
        organizations,
        selectedOrgId,
        setSelectedOrgId,
        addOrganization,
        updateOrganization,
        tickets,
        selectedTicketId,
        setSelectedTicketId,
        addTicket,
        addTicketComment,
        feedbacks,
        addFeedback,
        schedules,
        addSchedule,
        fieldVisits,
        addFieldVisit,
        notifications,
        markAllNotificationsRead,
        toast,
        showToast,
        downloadCsv,
      }}
    >
      <div className={highContrast ? 'high-contrast' : ''}>{children}</div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
