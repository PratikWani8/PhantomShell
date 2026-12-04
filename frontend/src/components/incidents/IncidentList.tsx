import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, Trash2, ShieldCheck, ChevronRight } from 'lucide-react';
import { Incident } from '../../types/incidents';
import { formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';
import { IncidentDetail } from './IncidentDetail';
import { api } from '../../services/api';

interface IncidentListProps {
  incidents: Incident[];
  onRefresh: () => void;
  onClear: () => void;
  onStatusChange: (id: string, status: 'open' | 'acknowledged' | 'dismissed') => void;
}

export const IncidentList: React.FC<IncidentListProps> = ({
  incidents,
  onRefresh,
  onClear,
  onStatusChange
}) => {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const filtered = incidents.filter((inc) => {
    if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
    if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
    return true;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      {/* Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#1c2530]">
        <div>
          <h2 className="text-base font-bold font-mono text-[#d1fae5] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#ff2a4b]" />
            <span>INCIDENT INVESTIGATION // DETECTIONS</span>
          </h2>
          <p className="text-xs text-[#64748b] font-mono mt-0.5">
            Deterministic security violations scored and narrated by the local AI engine.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            className="px-2.5 py-1.5 text-xs bg-[#0e1217] hover:bg-[#1c2530] text-[#94a3b8] border border-[#1c2530] rounded flex items-center gap-1.5 font-mono transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={onClear}
            className="px-2.5 py-1.5 text-xs bg-[#ff2a4b]/10 hover:bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/30 rounded flex items-center gap-1.5 font-mono transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Incidents</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between p-3 bg-[#0e1217] border border-[#1c2530] rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#64748b]">Status:</span>
          {['all', 'open', 'acknowledged', 'dismissed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30'
                  : 'text-[#64748b] hover:text-[#d1fae5]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#64748b]">Severity:</span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-[#080a0c] border border-[#1c2530] text-[#d1fae5] px-2 py-1 rounded outline-none"
          >
            <option value="all">All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Incidents Cards List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-[#0e1217] border border-[#1c2530] rounded-lg">
            <ShieldCheck className="w-10 h-10 text-[#00ff66] mx-auto opacity-70 mb-3" />
            <div className="text-sm font-mono text-[#d1fae5]">No incidents matching filter</div>
            <div className="text-xs text-[#64748b] mt-1 font-mono">
              System is operating within verified security parameters.
            </div>
          </div>
        ) : (
          filtered.map((inc) => (
            <div
              key={inc.id}
              onClick={() => setSelectedIncident(inc)}
              className="p-4 bg-[#0e1217] hover:bg-[#080a0c] border border-[#1c2530] hover:border-[#00ff66]/40 rounded-lg cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono select-none"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-[#d1fae5]">{inc.rule_name}</span>
                  <StatusBadge label={inc.severity.toUpperCase()} severity={inc.severity} />
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    inc.risk_score >= 75 ? 'bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/40' :
                    inc.risk_score >= 50 ? 'bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/40' :
                    'bg-[#06b6d4]/20 text-[#06b6d4] border border-[#06b6d4]/40'
                  }`}>
                    Threat Score: {inc.risk_score}/100
                  </span>
                  {inc.is_simulated && (
                    <span className="text-[10px] text-purple-400 font-bold px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/30 rounded">
                      [SIMULATED]
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#94a3b8] line-clamp-2">
                  {inc.evidence_summary}
                </p>

                {inc.ai_narration && (
                  <p className="text-[11px] text-[#00ff66] italic line-clamp-1">
                    "{inc.ai_narration}"
                  </p>
                )}

                <div className="text-[10px] text-[#64748b] flex items-center gap-3">
                  <span>Detected: {formatDate(inc.created_at)}</span>
                  <span>Rule: {inc.rule_id}</span>
                  <span className="capitalize">Status: {inc.status}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <span className="text-xs text-[#00ff66] hover:underline flex items-center gap-1">
                  <span>Inspect</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Incident Detail Modal */}
      <IncidentDetail
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        onStatusChange={(id, st) => {
          onStatusChange(id, st);
          if (selectedIncident && selectedIncident.id === id) {
            setSelectedIncident({ ...selectedIncident, status: st });
          }
        }}
        onRefreshIncident={async (id) => {
          try {
            const updated = await api.getIncident(id);
            setSelectedIncident(updated);
          } catch {}
        }}
      />
    </div>
  );
};
