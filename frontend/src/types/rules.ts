import { EventSeverity } from './events';

export interface RuleDefinition {
  rule_id: string;
  rule_name: string;
  description: string;
  severity: EventSeverity;
  required_evidence: string[];
  matching_conditions: string;
  rationale: string;
  suggested_investigation: string;
  enabled: boolean;
}
