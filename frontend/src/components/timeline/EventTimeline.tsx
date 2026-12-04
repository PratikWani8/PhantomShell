import React, { useState } from 'react';
import { Activity, Search, RefreshCw, Trash2, Eye } from 'lucide-react';
import { NormalizedEvent } from '../../types/events';
import { formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';
import { EventDetailModal } from './EventDetailModal';

interface EventTimelineProps {
  events: NormalizedEvent[];
  onRefresh: () => void;
  onClear: () => void;
}

export const EventTimeline: React.FC<EventTimelineProps> = ({ events, onRefresh, onClear }) => {
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<NormalizedEvent | null>(null);

  const filteredEvents = events.filter((ev) => {
    if (selectedSeverity !== 'all' && ev.severity !== selectedSeverity) return false;
    if (selectedSource !== 'all' && ev.source !== selectedSource) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchType = ev.event_type.toLowerCase().includes(q);
      const matchPath = ev.relative_path?.toLowerCase().includes(q) ?? false;
      const matchProc = ev.process_name?.toLowerCase().includes(q) ?? false;
      const matchEvid = JSON.stringify(ev.evidence).toLowerCase().includes(q);
      return matchType || matchPath || matchProc || matchEvid;
    }
    return true;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      {/* Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#1c2530]">
        <div>
          <h2 className="text-base font-bold font-mono text-[#d1fae5] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#00ff66]" />
            <span>EVENT TIMELINE // TELEMETRY AUDIT</span>
          </h2>
          <p className="text-xs text-[#64748b] font-mono mt-0.5">
            Normalized observation stream captured from active system collectors and test fixtures.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            title="Refresh Events"
            className="px-2.5 py-1.5 text-xs bg-[#0e1217] hover:bg-[#1c2530] text-[#94a3b8] border border-[#1c2530] rounded flex items-center gap-1.5 font-mono transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={onClear}
            title="Clear Event History"
            className="px-2.5 py-1.5 text-xs bg-[#ff2a4b]/10 hover:bg-[#ff2a4b]/20 text-[#ff2a4b] border border-[#ff2a4b]/30 rounded flex items-center gap-1.5 font-mono transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3 bg-[#0e1217] border border-[#1c2530] rounded-lg flex flex-wrap items-center gap-3 font-mono text-xs">
        {/* Search Input */}
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search processes, paths, evidence..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#080a0c] border border-[#1c2530] focus:border-[#00ff66]/50 rounded text-[#d1fae5] outline-none text-xs"
          />
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-[#64748b]">Severity:</span>
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-[#080a0c] border border-[#1c2530] text-[#d1fae5] px-2 py-1.5 rounded outline-none"
          >
            <option value="all">All Severities</option>
            <option value="info">Info</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Source Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-[#64748b]">Source:</span>
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="bg-[#080a0c] border border-[#1c2530] text-[#d1fae5] px-2 py-1.5 rounded outline-none"
          >
            <option value="all">All Sources</option>
            <option value="process_collector">Process Collector</option>
            <option value="file_collector">File Collector</option>
            <option value="command_collector">Command Collector</option>
            <option value="demo_fixture">Demo Fixture</option>
          </select>
        </div>
      </div>

      {/* Events Table / Feed */}
      <div className="border border-[#1c2530] rounded-lg overflow-hidden bg-[#0e1217]">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-[#080a0c] border-b border-[#1c2530] text-[#64748b] select-none">
              <tr>
                <th className="py-2.5 px-3">TIMESTAMP</th>
                <th className="py-2.5 px-3">SEVERITY</th>
                <th className="py-2.5 px-3">EVENT TYPE</th>
                <th className="py-2.5 px-3">SOURCE</th>
                <th className="py-2.5 px-3">TARGET / METADATA</th>
                <th className="py-2.5 px-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c2530]">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#64748b]">
                    No events matching current criteria.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((ev) => (
                  <tr 
                    key={ev.id} 
                    className="hover:bg-[#080a0c]/80 transition-colors cursor-pointer"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    <td className="py-2 px-3 text-[#94a3b8] whitespace-nowrap">
                      {formatDate(ev.timestamp)}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <StatusBadge label={ev.severity.toUpperCase()} severity={ev.severity} />
                    </td>
                    <td className="py-2 px-3 font-semibold text-[#00ff66] whitespace-nowrap">
                      {ev.event_type}
                    </td>
                    <td className="py-2 px-3 text-[#06b6d4] whitespace-nowrap">
                      {ev.source}
                    </td>
                    <td className="py-2 px-3 text-[#d1fae5] max-w-md truncate">
                      {ev.process_name ? (
                        <span>
                          <span className="text-[#64748b]">proc: </span>{ev.process_name} (PID: {ev.pid})
                        </span>
                      ) : ev.relative_path ? (
                        <span>
                          <span className="text-[#64748b]">path: </span>{ev.relative_path}
                        </span>
                      ) : (
                        <span>{ev.evidence?.command || JSON.stringify(ev.evidence)}</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(ev);
                        }}
                        className="p-1 hover:text-[#00ff66] text-[#64748b] transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <EventDetailModal 
        event={selectedEvent} 
        onClose={() => setSelectedEvent(null)} 
      />
    </div>
  );
};
