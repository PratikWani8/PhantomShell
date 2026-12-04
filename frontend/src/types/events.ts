export type EventSeverity = 'info' | 'low' | 'medium' | 'high' | 'critical';

export interface NormalizedEvent {
  id: string;
  timestamp: string;
  event_type: string;
  source: string;
  severity: EventSeverity;
  pid?: number | null;
  process_name?: string | null;
  parent_pid?: number | null;
  executable_path?: string | null;
  relative_path?: string | null;
  evidence: Record<string, any>;
  collection_status: string;
  is_simulated: boolean;
}

export interface EventFilterParams {
  event_type?: string;
  severity?: string;
  source?: string;
  search?: string;
  is_simulated?: boolean;
  limit?: number;
  offset?: number;
}
