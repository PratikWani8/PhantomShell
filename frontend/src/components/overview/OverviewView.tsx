import React from 'react';
import { Activity, AlertTriangle, ShieldCheck, Ghost, Terminal, Play, ArrowRight } from 'lucide-react';
import { RiskMeter } from './RiskMeter';
import { SeverityChart } from './SeverityChart';
import { SystemSummary } from '../../types/ai';
import { Incident } from '../../types/incidents';
import { NormalizedEvent } from '../../types/events';
import { formatDate } from '../../utils/formatters';

interface OverviewViewProps {
  summary: SystemSummary | null;
  recentIncidents: Incident[];
  recentEvents: NormalizedEvent[];
  onNavigateTab: (tab: any) => void;
  onOpenDemo: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  summary,
  recentIncidents,
  recentEvents,
  onNavigateTab,
  onOpenDemo
}) => {
  const severityCounts = [
    { severity: 'Info', count: recentEvents.filter(e => e.severity === 'info').length },
    { severity: 'Low', count: recentEvents.filter(e => e.severity === 'low').length + recentIncidents.filter(i => i.severity === 'low').length },
    { severity: 'Medium', count: recentEvents.filter(e => e.severity === 'medium').length + recentIncidents.filter(i => i.severity === 'medium').length },
    { severity: 'High', count: recentEvents.filter(e => e.severity === 'high').length + recentIncidents.filter(i => i.severity === 'high').length },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto overflow-y-auto max-h-[calc(100vh-3.5rem)] terminal-scroll">
      {/* Ghost Narration Banner */}
      <div className="p-4 bg-[#0e1217] border border-[#00ff66]/30 rounded-lg relative overflow-hidden shadow-[0_0_15px_rgba(0,255,102,0.05)]">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#00ff66]" />
        <div className="flex items-start gap-3">
          <div className="p-2 bg-[#00ff66]/10 rounded border border-[#00ff66]/20 mt-0.5">
            <Ghost className="w-5 h-5 text-[#00ff66] animate-pulse-subtle" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#00ff66] flex items-center gap-2">
              <span>LATEST GHOST TRANSMISSION</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66] animate-ping" />
            </div>
            <p className="mt-1 text-sm font-mono text-[#d1fae5] italic">
              "{summary?.latest_ghost_narration || 'The circuits hum with quiet telemetry. Observation is armed.'}"
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Events */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg">
          <div className="flex items-center justify-between text-[#64748b] text-xs font-mono">
            <span>OBSERVED EVENTS</span>
            <Activity className="w-4 h-4 text-[#00ff66]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[#d1fae5]">
            {summary?.total_events ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">
            Bounded telemetry log
          </div>
        </div>

        {/* Active Incidents */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg">
          <div className="flex items-center justify-between text-[#64748b] text-xs font-mono">
            <span>OPEN INCIDENTS</span>
            <AlertTriangle className="w-4 h-4 text-[#ff2a4b]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[#ff2a4b]">
            {summary?.open_incidents ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">
            Deterministic rule alerts
          </div>
        </div>

        {/* Local Monitoring Status */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg">
          <div className="flex items-center justify-between text-[#64748b] text-xs font-mono">
            <span>COLLECTORS</span>
            <ShieldCheck className="w-4 h-4 text-[#06b6d4]" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-[#06b6d4]">
            {summary?.monitoring_active ? 'ACTIVE' : 'STANDBY'}
          </div>
          <div className="mt-1 text-[11px] text-[#64748b]">
            Process & filesystem sensors
          </div>
        </div>

        {/* Quick Demo Trigger */}
        <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-purple-400 text-xs font-mono">
            <span>HACKATHON DEMO</span>
            <Play className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xs text-[#94a3b8] mt-1">
            Simulate realistic attack scenarios with full audit trail.
          </div>
          <button
            onClick={onOpenDemo}
            className="mt-2 py-1.5 px-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded text-xs font-mono flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>LAUNCH DEMO</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Middle Grid: Threat Meter & Severity Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <RiskMeter 
            score={summary?.highest_risk_score ?? 0} 
            label={summary?.highest_risk_label ?? 'None'} 
          />
        </div>

        <div className="md:col-span-2 p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-[#d1fae5]">INCIDENT & EVENT SEVERITY SPECTRUM</span>
            <span className="text-[10px] font-mono text-[#64748b]">Deterministic Risk Distribution</span>
          </div>
          <SeverityChart data={severityCounts} />
        </div>
      </div>

      {/* Recent Incidents & Event Activity Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Incidents */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg">
          <div className="flex items-center justify-between pb-3 border-b border-[#1c2530]">
            <span className="text-xs font-mono font-bold text-[#d1fae5] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#ff2a4b]" />
              <span>ACTIVE INCIDENT LOG</span>
            </span>
            <button
              onClick={() => onNavigateTab('incidents')}
              className="text-xs text-[#00ff66] hover:underline flex items-center gap-1 font-mono"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {recentIncidents.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#64748b] font-mono">
                No active security incidents detected.
              </div>
            ) : (
              recentIncidents.slice(0, 4).map((inc) => (
                <div 
                  key={inc.id}
                  onClick={() => onNavigateTab('incidents')}
                  className="p-2.5 bg-[#080a0c] border border-[#1c2530] hover:border-[#00ff66]/40 rounded cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#d1fae5]">{inc.rule_name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ff2a4b]/10 text-[#ff2a4b] border border-[#ff2a4b]/30">
                      Score: {inc.risk_score}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-[#94a3b8] truncate">
                    {inc.evidence_summary}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-[#64748b]">
                    <span>{formatDate(inc.created_at)}</span>
                    {inc.is_simulated && (
                      <span className="text-purple-400 font-bold">[SIMULATED]</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Launchpad to Terminal */}
        <div className="p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#1c2530]">
              <span className="text-xs font-mono font-bold text-[#d1fae5] flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#00ff66]" />
                <span>CONSTRAINED TERMINAL</span>
              </span>
              <button
                onClick={() => onNavigateTab('terminal')}
                className="text-xs text-[#00ff66] hover:underline flex items-center gap-1 font-mono"
              >
                <span>Open Terminal</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <p className="mt-3 text-xs text-[#94a3b8] font-mono leading-relaxed">
              PhantomShell includes an application-owned, read-only terminal panel. It permits zero arbitrary shell execution, rejecting unsafe commands while deterministically logging boundary and sensitive target probes.
            </p>
            <div className="mt-4 p-3 bg-[#080a0c] border border-[#1c2530] rounded text-xs font-mono text-[#64748b] space-y-1">
              <div>$ help - View approved read-only operations</div>
              <div>$ status - Check telemetry sensor health</div>
              <div>$ scan &lt;path&gt; - Audit path boundary violations</div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('terminal')}
            className="mt-4 w-full py-2 bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] border border-[#00ff66]/30 rounded text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Terminal className="w-4 h-4" />
            <span>ENTER HAUNTED TERMINAL</span>
          </button>
        </div>
      </div>
    </div>
  );
};
