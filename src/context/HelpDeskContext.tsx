import React, { createContext, use, useEffect, useState } from 'react';
import initialDb from '../data/db.json';
import type {
  HelpDeskDatabase,
  ImpactUrgency,
  Incident,
  PriorityCode,
  ServiceRequest,
  UserAccount,
  WorkLogEntry,
} from '../types/helpdesk';

const STORAGE_KEY = 'it_helpdesk_json_db_v1';

export function calculatePriority(impact: ImpactUrgency, urgency: ImpactUrgency): PriorityCode {
  if (impact === 'High' && urgency === 'High') return 'P1';
  if ((impact === 'High' && urgency === 'Medium') || (impact === 'Medium' && urgency === 'High')) return 'P2';
  if ((impact === 'High' && urgency === 'Low') || (impact === 'Medium' && urgency === 'Medium') || (impact === 'Low' && urgency === 'High')) {
    return 'P3';
  }
  return 'P4';
}

export function priorityToSlaId(priority: PriorityCode): string {
  switch (priority) {
    case 'P1':
      return 'SLA-CRIT';
    case 'P2':
      return 'SLA-HIGH';
    case 'P3':
      return 'SLA-MED';
    case 'P4':
      return 'SLA-LOW';
  }
}

interface HelpDeskContextValue {
  db: HelpDeskDatabase;
  setDb: React.Dispatch<React.SetStateAction<HelpDeskDatabase>>;
  currentUser: UserAccount;
  setCurrentUserById: (id: string) => void;
  addIncident: (inc: Omit<Incident, 'incident_id' | 'incident_no' | 'worklogs'>) => Incident;
  updateIncident: (incident_id: string, patch: Partial<Incident>) => void;
  addIncidentWorklog: (incident_id: string, note: string) => void;
  addServiceRequest: (sr: Omit<ServiceRequest, 'request_id' | 'request_no' | 'fulfillment_worklogs'>) => ServiceRequest;
  updateServiceRequest: (request_id: string, patch: Partial<ServiceRequest>) => void;
  addSrWorklog: (request_id: string, entry: Omit<WorkLogEntry, 'id' | 'author_id' | 'author_name' | 'timestamp'>) => void;
  pushNotification: (channel: 'Email' | 'LINE', recipient: string, subject: string, message: string) => void;
  exportJson: () => void;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetDatabase: () => void;
}

const HelpDeskContext = createContext<HelpDeskContextValue | null>(null);

export function HelpDeskProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<HelpDeskDatabase>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as HelpDeskDatabase;
      }
    } catch {
      // Fallback to bundled db.json
    }
    return initialDb as HelpDeskDatabase;
  });

  const [currentUserId, setCurrentUserId] = useState<string>('EMP004');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  const currentUser = db.users.find((u) => u.id === currentUserId) || db.users[0];

  const pushNotification = (channel: 'Email' | 'LINE', recipient: string, subject: string, message: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setDb((prev) => ({
      ...prev,
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          channel,
          recipient,
          subject,
          message,
          status: 'Sent',
          timestamp: now,
        },
        ...prev.notifications,
      ],
    }));
  };

  const addIncident = (inc: Omit<Incident, 'incident_id' | 'incident_no' | 'worklogs'>): Incident => {
    const seq = db.incidents.length + 101;
    const newInc: Incident = {
      ...inc,
      incident_id: `INC-${Date.now()}`,
      incident_no: `INC-2026-${String(seq).padStart(6, '0')}`,
      worklogs: [],
    };
    setDb((prev) => ({
      ...prev,
      incidents: [newInc, ...prev.incidents],
    }));
    pushNotification('LINE', 'IT Alert Group', `[${newInc.priority}] ${newInc.incident_no}`, newInc.subject);
    return newInc;
  };

  const updateIncident = (incident_id: string, patch: Partial<Incident>) => {
    setDb((prev) => ({
      ...prev,
      incidents: prev.incidents.map((item) => (item.incident_id === incident_id ? { ...item, ...patch } : item)),
    }));
  };

  const addIncidentWorklog = (incident_id: string, note: string) => {
    const entry: WorkLogEntry = {
      id: `WL-${Date.now()}`,
      author_id: currentUser.id,
      author_name: currentUser.name,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      note,
    };
    setDb((prev) => ({
      ...prev,
      incidents: prev.incidents.map((item) =>
        item.incident_id === incident_id ? { ...item, worklogs: [entry, ...item.worklogs] } : item
      ),
    }));
  };

  const addServiceRequest = (
    sr: Omit<ServiceRequest, 'request_id' | 'request_no' | 'fulfillment_worklogs'>
  ): ServiceRequest => {
    const seq = db.serviceRequests.length + 1;
    const newSr: ServiceRequest = {
      ...sr,
      request_id: `SR-${Date.now()}`,
      request_no: `SR-2026-${String(seq).padStart(6, '0')}`,
      fulfillment_worklogs: [],
    };
    setDb((prev) => ({
      ...prev,
      serviceRequests: [newSr, ...prev.serviceRequests],
    }));
    pushNotification('Email', 'approvers@company.co.th', `[New SR] ${newSr.request_no}`, newSr.subject);
    return newSr;
  };

  const updateServiceRequest = (request_id: string, patch: Partial<ServiceRequest>) => {
    setDb((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((item) =>
        item.request_id === request_id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addSrWorklog = (
    request_id: string,
    entry: Omit<WorkLogEntry, 'id' | 'author_id' | 'author_name' | 'timestamp'>
  ) => {
    const log: WorkLogEntry = {
      ...entry,
      id: `FWL-${Date.now()}`,
      author_id: currentUser.id,
      author_name: currentUser.name,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setDb((prev) => ({
      ...prev,
      serviceRequests: prev.serviceRequests.map((item) =>
        item.request_id === request_id
          ? { ...item, fulfillment_worklogs: [log, ...item.fulfillment_worklogs] }
          : item
      ),
    }));
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it-helpdesk-db-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as HelpDeskDatabase;
      if (!parsed.incidents || !parsed.serviceRequests || !parsed.serviceCatalog) {
        return { ok: false, error: 'โครงสร้าง JSON ไม่ถูกต้อง (ไม่พบ incidents / serviceRequests / serviceCatalog)' };
      }
      setDb(parsed);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  };

  const resetDatabase = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDb(initialDb as HelpDeskDatabase);
  };

  return (
    <HelpDeskContext.Provider
      value={{
        db,
        setDb,
        currentUser,
        setCurrentUserById: setCurrentUserId,
        addIncident,
        updateIncident,
        addIncidentWorklog,
        addServiceRequest,
        updateServiceRequest,
        addSrWorklog,
        pushNotification,
        exportJson,
        importJson,
        resetDatabase,
      }}
    >
      {children}
    </HelpDeskContext.Provider>
  );
}

export function useHelpDesk() {
  const ctx = use(HelpDeskContext);
  if (!ctx) throw new Error('useHelpDesk must be used inside HelpDeskProvider');
  return ctx;
}
