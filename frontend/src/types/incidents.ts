import { EventSeverity } from './events';

export type RiskLabel = 'Informational' | 'Low' | 'Medium' | 'High';
export type IncidentStatus = 'open' | 'acknowledged' | 'dismissed';
export type AIStatus = 'pending' | 'completed' | 'fallback' | 'failed';

export interface Incident {
  id: string;
  created_at: string;
  updated_at?: string;
  rule_id: string;
  rule_name: string;
  description: string;
  severity: EventSeverity;
  risk_score: number;
  risk_label: RiskLabel;
  confidence: number;
  evidence_summary: string;
  evidence_data: Record<string, any>;
  suggested_investigation: string;
  ai_narration?: string | null;
  ai_factual_explanation?: string | null;
  ai_recommendation?: string | null;
  ai_status: AIStatus;
  status: IncidentStatus;
  is_simulated: boolean;
}

export interface IncidentFilterParams {
  severity?: string;
  risk_label?: string;
  status?: string;
  rule_id?: string;
  is_simulated?: boolean;
  limit?: number;
  offset?: number;
}
