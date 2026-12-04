import React, { useState, useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { RuleDefinition } from '../../types/rules';
import { api } from '../../services/api';
import { StatusBadge } from '../common/StatusBadge';

export const RulesView: React.FC = () => {
  const [rules, setRules] = useState<RuleDefinition[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRules = async () => {
    try {
      const data = await api.getRules();
      setRules(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggle = async (ruleId: string, currentEnabled: boolean) => {
    try {
      await api.toggleRule(ruleId, !currentEnabled);
      setRules((prev) =>
        prev.map((r) => (r.rule_id === ruleId ? { ...r, enabled: !currentEnabled } : r))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="pb-4 border-b border-[#1c2530]">
        <h2 className="text-base font-bold font-mono text-[#d1fae5] flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#00ff66]" />
          <span>DETERMINISTIC DETECTION RULES ENGINE</span>
        </h2>
        <p className="text-xs text-[#64748b] font-mono mt-0.5">
          Explicit, explainable security logic that evaluates system telemetry independently of the LLM.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center font-mono text-xs text-[#64748b]">
          Loading active rules...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule) => (
            <div
              key={rule.rule_id}
              className={`p-4 bg-[#0e1217] border rounded-lg flex flex-col justify-between font-mono text-xs transition-all ${
                rule.enabled ? 'border-[#1c2530] hover:border-[#00ff66]/40' : 'border-[#1c2530]/50 opacity-60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#d1fae5]">{rule.rule_name}</span>
                    <StatusBadge label={rule.severity.toUpperCase()} severity={rule.severity} />
                  </div>
                  <button
                    onClick={() => handleToggle(rule.rule_id, rule.enabled)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-colors ${
                      rule.enabled
                        ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
                        : 'bg-[#64748b]/10 text-[#64748b] border-[#64748b]/30'
                    }`}
                  >
                    {rule.enabled ? 'ACTIVE' : 'DISABLED'}
                  </button>
                </div>

                <div className="text-[11px] text-[#00ff66] font-semibold">
                  {rule.rule_id}
                </div>

                <p className="text-[#94a3b8] leading-relaxed">
                  {rule.description}
                </p>

                <div className="p-2.5 bg-[#080a0c] border border-[#1c2530] rounded space-y-2 text-[11px]">
                  <div>
                    <span className="text-[#64748b] block font-bold">MATCHING CONDITION:</span>
                    <span className="text-[#d1fae5]">{rule.matching_conditions}</span>
                  </div>
                  <div>
                    <span className="text-[#64748b] block font-bold">REQUIRED EVIDENCE:</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {rule.required_evidence.map((ev) => (
                        <span key={ev} className="px-1.5 py-0.2 bg-[#1c2530] text-[#06b6d4] rounded text-[10px]">
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#64748b] block font-bold">RATIONALE:</span>
                    <span className="text-[#94a3b8]">{rule.rationale}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1c2530] text-[10px] text-[#64748b]">
                <span className="font-bold text-[#06b6d4]">Investigation: </span>
                {rule.suggested_investigation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
