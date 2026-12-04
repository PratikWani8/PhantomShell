export interface CollectorStatus {
  name: string;
  enabled: boolean;
  running: boolean;
  events_collected: number;
  last_event_time: string;
  error_message: string;
}

export interface MonitoringStatus {
  is_active: boolean;
  is_paused: boolean;
  monitored_directory: string;
  collectors: Record<string, CollectorStatus>;
  total_events_captured: number;
  active_incidents_count: number;
}

export interface TerminalCommandResponse {
  command: string;
  output: string;
  exit_code: number;
  error: string;
  event_id: string;
  execution_time_ms: number;
}
