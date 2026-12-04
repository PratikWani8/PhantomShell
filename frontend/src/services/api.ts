import { API_BASE } from '../utils/constants';
import { NormalizedEvent, EventFilterParams } from '../types/events';
import { Incident, IncidentFilterParams, IncidentStatus } from '../types/incidents';
import { RuleDefinition } from '../types/rules';
import { MonitoringStatus, TerminalCommandResponse } from '../types/monitoring';
import { AIStatus, AIExplanation, AIChatResponse, SystemSummary } from '../types/ai';
import { AppSettings } from '../types/settings';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });
  if (!res.ok) {
    let errorMsg = `HTTP Error ${res.status}`;
    try {
      const err = await res.json();
      if (err.detail) errorMsg = typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail);
    } catch {}
    throw new Error(errorMsg);
  }
  return res.json();
}

export const api = {
  // System
  getHealth: () => fetchJson<{ status: string; local_ai_connected: boolean; model: string }>(`${API_BASE}/health`),
  getSummary: () => fetchJson<SystemSummary>(`${API_BASE}/system/summary`),

  // Monitoring
  getMonitoringStatus: () => fetchJson<MonitoringStatus>(`${API_BASE}/monitoring/status`),
  startMonitoring: () => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/start`, { method: 'POST' }),
  stopMonitoring: () => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/stop`, { method: 'POST' }),
  pauseMonitoring: () => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/pause`, { method: 'POST' }),
  resumeMonitoring: () => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/resume`, { method: 'POST' }),
  updateDirectory: (directory_path: string) => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/directory`, {
    method: 'POST',
    body: JSON.stringify({ directory_path })
  }),
  toggleCollector: (collector_name: string, enabled: boolean) => fetchJson<{ message: string; status: MonitoringStatus }>(`${API_BASE}/monitoring/collector/toggle`, {
    method: 'POST',
    body: JSON.stringify({ collector_name, enabled })
  }),

  // Terminal
  executeTerminalCommand: (command: string) => fetchJson<TerminalCommandResponse>(`${API_BASE}/terminal/execute`, {
    method: 'POST',
    body: JSON.stringify({ command })
  }),

  // Events
  getEvents: (params?: EventFilterParams) => {
    const q = new URLSearchParams();
    if (params?.event_type) q.set('event_type', params.event_type);
    if (params?.severity) q.set('severity', params.severity);
    if (params?.source) q.set('source', params.source);
    if (params?.search) q.set('search', params.search);
    if (params?.is_simulated !== undefined) q.set('is_simulated', String(params.is_simulated));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.offset) q.set('offset', String(params.offset));
    return fetchJson<{ total: number; events: NormalizedEvent[]; limit: number; offset: number }>(`${API_BASE}/events?${q.toString()}`);
  },
  getEvent: (id: string) => fetchJson<NormalizedEvent>(`${API_BASE}/events/${id}`),
  clearEvents: () => fetchJson<{ message: string; deleted_count: number }>(`${API_BASE}/events?confirm=true`, { method: 'DELETE' }),

  // Incidents
  getIncidents: (params?: IncidentFilterParams) => {
    const q = new URLSearchParams();
    if (params?.severity) q.set('severity', params.severity);
    if (params?.risk_label) q.set('risk_label', params.risk_label);
    if (params?.status) q.set('status', params.status);
    if (params?.rule_id) q.set('rule_id', params.rule_id);
    if (params?.is_simulated !== undefined) q.set('is_simulated', String(params.is_simulated));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.offset) q.set('offset', String(params.offset));
    return fetchJson<{ total: number; incidents: Incident[]; limit: number; offset: number }>(`${API_BASE}/incidents?${q.toString()}`);
  },
  getIncident: (id: string) => fetchJson<Incident>(`${API_BASE}/incidents/${id}`),
  updateIncidentStatus: (id: string, status: IncidentStatus) => fetchJson<Incident>(`${API_BASE}/incidents/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  }),
  clearIncidents: () => fetchJson<{ message: string; deleted_count: number }>(`${API_BASE}/incidents?confirm=true`, { method: 'DELETE' }),

  // Rules
  getRules: () => fetchJson<RuleDefinition[]>(`${API_BASE}/rules`),
  toggleRule: (rule_id: string, enabled: boolean) => fetchJson<{ message: string }>(`${API_BASE}/rules/${rule_id}?enabled=${enabled}`, {
    method: 'PATCH'
  }),

  // AI
  getAIStatus: () => fetchJson<AIStatus>(`${API_BASE}/ai/status`),
  explainIncident: (id: string) => fetchJson<AIExplanation>(`${API_BASE}/ai/explain/${id}`, { method: 'POST' }),
  chat: (question: string, incident_id?: string) => fetchJson<AIChatResponse>(`${API_BASE}/ai/chat`, {
    method: 'POST',
    body: JSON.stringify({ question, incident_id })
  }),

  // Settings
  getSettings: () => fetchJson<AppSettings>(`${API_BASE}/settings`),
  updateSettings: (settings: Partial<AppSettings>) => fetchJson<AppSettings>(`${API_BASE}/settings`, {
    method: 'PATCH',
    body: JSON.stringify(settings)
  }),

  // Demo
  runCuratedDemo: () => fetchJson<{ status: string; message: string; steps_executed: string[] }>(`${API_BASE}/demo/run-curated`, { method: 'POST' }),
  runRandomDemo: () => fetchJson<{ status: string; message: string; event_id: string }>(`${API_BASE}/demo/run-random`, { method: 'POST' }),
  resetDemoData: () => fetchJson<{ message: string; cleared_events: number; cleared_incidents: number }>(`${API_BASE}/demo/reset`, { method: 'POST' })
};
