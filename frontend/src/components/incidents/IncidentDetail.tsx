import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  Ghost, 
  CheckCircle, 
  Ban, 
  RefreshCw 
} from 'lucide-react';
import { Incident } from '../../types/incidents';
import { formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';
import { api } from '../../services/api';

interface IncidentDetailProps {
  incident: Incident | null;
  onClose: () => void;
  onStatusChange: (id: string, status: 'open' | 'acknowledged' | 'dismissed') => void;
  onRefreshIncident: (id: string) => void;
}

export const IncidentDetail: React.FC<IncidentDetailProps> = ({
  incident,
  onClose,
  onStatusChange,
  onRefreshIncident
}) => {
  const [isRequestingAI, setIsRequestingAI] = useState(false);

  if (!incident) return null;

  const handleRequestAI = async () => {
    setIsRequestingAI(true);
    try {
      await api.explainIncident(incident.id);
      onRefreshIncident(incident.id);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRequestingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 select-none">
      <div className="w-full max-w-3xl bg-[#0e1217] border border-[#1c2530] rounded-lg shadow-2xl overflow-hidden font-mono text-xs flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="h-14 px-4 border-b border-[#1c2530] flex items-center justify-between bg-[#080a0c]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded bg-[#ff2a4b]/10 border border-[#ff2a4b]/30">
              <AlertTriangle className="w-4 h-4 text-[#ff2a4b]" />
            </div>
            <div>
              <div className="font-bold text-sm text-[#d1fae5] flex items-center gap-2">
                <span>{incident.rule_name}</span>
                <span className="text-[10px] text-[#64748b]">({incident.rule_id})</span>
              </div>
              <div className="text-[10px] text-[#64748b] flex items-center gap-2">
                <span>Created: {formatDate(incident.created_at)}</span>
                {incident.is_simulated && (
                  <span className="text-purple-400 font-bold">[SIMULATED FIXTURE]</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge label={incident.status.toUpperCase()} severity={incident.status === 'open' ? 'high' : 'info'} />
            <button 
              onClick={onClose}
              className="p-1.5 text-[#64748b] hover:text-[#d1fae5] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 terminal-scroll">
          {/* Risk & Severity Banner */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-[#080a0c] border border-[#1c2530] rounded">
            <div>
              <span className="text-[10px] text-[#64748b] block">DETERMINISTIC RISK SCORE:</span>
              <span className="text-lg font-bold text-[#ff2a4b]">{incident.risk_score} / 100</span>
              <span className="text-[10px] text-[#64748b] block">Confidence: {Math.round(incident.confidence * 100)}%</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">SEVERITY LEVEL:</span>
              <StatusBadge label={incident.severity.toUpperCase()} severity={incident.severity} />
              <span className="text-[10px] text-[#64748b] block mt-1">Label: {incident.risk_label}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">RULE STATUS:</span>
              <span className="text-[#00ff66] font-bold">TRIGGERED & RECORDED</span>
            </div>
          </div>

          {/* Evidence Summary */}
          <div className="space-y-1">
            <span className="text-[10px] text-[#00ff66] uppercase font-bold block">EVIDENCE SUMMARY:</span>
            <div className="p-3 bg-[#080a0c] border border-[#1c2530] rounded text-[#d1fae5] text-xs leading-relaxed">
              {incident.evidence_summary}
            </div>
          </div>

          {/* Ghost AI Commentary Card */}
          <div className="p-4 bg-[#080a0c] border border-[#00ff66]/30 rounded-lg space-y-3 relative">
            <div className="flex items-center justify-between pb-2 border-b border-[#1c2530]">
              <div className="flex items-center gap-2 text-[#00ff66]">
                <Ghost className="w-4 h-4 animate-pulse-subtle" />
                <span className="font-bold text-xs">THE GHOST // LOCAL AI SYNTHESIS</span>
              </div>
              <div className="flex items-center gap-2">
                {incident.ai_status === 'fallback' && (
                  <span className="text-[10px] text-[#f59e0b] px-1.5 py-0.5 rounded bg-[#f59e0b]/10 border border-[#f59e0b]/30">
                    DETERMINISTIC FALLBACK
                  </span>
                )}
                <button
                  onClick={handleRequestAI}
                  disabled={isRequestingAI}
                  title="Re-run AI explanation"
                  className="p-1 text-[#64748b] hover:text-[#00ff66] transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRequestingAI ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {incident.ai_narration ? (
              <div className="space-y-2">
                <div>
                  <span className="text-[10px] text-[#64748b] block">ATMOSPHERIC NARRATION:</span>
                  <p className="text-xs italic text-[#00ff66] font-semibold">
                    {incident.ai_narration}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748b] block">FACTUAL FINDINGS:</span>
                  <p className="text-xs text-[#94a3b8] leading-relaxed">
                    {incident.ai_factual_explanation}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748b] block">RECOMMENDED INVESTIGATION:</span>
                  <p className="text-xs text-[#06b6d4] leading-relaxed">
                    {incident.ai_recommendation || incident.suggested_investigation}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-3 text-center text-xs text-[#64748b]">
                {isRequestingAI ? 'Synthesizing local AI explanation...' : 'AI explanation pending. Click refresh icon to generate.'}
              </div>
            )}
          </div>

          {/* Detailed Evidence JSON */}
          <div className="space-y-1">
            <span className="text-[10px] text-[#64748b] uppercase block">INCIDENT TELEMETRY DATA:</span>
            <pre className="p-3 bg-[#080a0c] border border-[#1c2530] rounded text-[#94a3b8] text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-48 terminal-scroll">
              {JSON.stringify(incident.evidence_data, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="h-14 px-4 border-t border-[#1c2530] flex items-center justify-between bg-[#080a0c]">
          <div className="flex items-center gap-2">
            {incident.status === 'open' && (
              <>
                <button
                  onClick={() => onStatusChange(incident.id, 'acknowledged')}
                  className="px-3 py-1.5 bg-[#f59e0b]/10 hover:bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30 rounded text-xs flex items-center gap-1.5 transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Acknowledge</span>
                </button>
                <button
                  onClick={() => onStatusChange(incident.id, 'dismissed')}
                  className="px-3 py-1.5 bg-[#64748b]/10 hover:bg-[#64748b]/20 text-[#64748b] border border-[#64748b]/30 rounded text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>Dismiss</span>
                </button>
              </>
            )}
            {incident.status !== 'open' && (
              <button
                onClick={() => onStatusChange(incident.id, 'open')}
                className="px-3 py-1.5 bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] border border-[#00ff66]/30 rounded text-xs flex items-center gap-1.5 transition-colors"
              >
                <span>Re-open Incident</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#1c2530] hover:bg-[#283545] text-[#d1fae5] rounded text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
