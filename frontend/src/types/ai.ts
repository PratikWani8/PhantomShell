export interface AIStatus {
  is_available: boolean;
  model: string;
  base_url: string;
  latency_ms?: number | null;
  installed_models: string[];
  error_message?: string | null;
}

export interface AIExplanation {
  incident_id: string;
  narration: string;
  factual_explanation: string;
  recommendation: string;
  is_fallback: boolean;
  model_used: string;
}

export interface AIChatResponse {
  answer: string;
  evidence_referenced: any[];
  is_fallback: boolean;
  model_used: string;
  tool_calls: string[];
}

export interface SystemSummary {
  total_events: number;
  total_incidents: number;
  open_incidents: number;
  highest_risk_score: number;
  highest_risk_label: string;
  monitoring_active: boolean;
  ai_available: boolean;
  active_monitored_directory: string;
  latest_ghost_narration: string;
}
