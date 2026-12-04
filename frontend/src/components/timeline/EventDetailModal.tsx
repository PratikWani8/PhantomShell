import React from 'react';
import { X, Activity, Cpu, FileText } from 'lucide-react';
import { NormalizedEvent } from '../../types/events';
import { formatDate } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface EventDetailModalProps {
  event: NormalizedEvent | null;
  onClose: () => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, onClose }) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-[#0e1217] border border-[#1c2530] rounded-lg shadow-2xl overflow-hidden font-mono text-xs">
        {/* Header */}
        <div className="h-12 px-4 border-b border-[#1c2530] flex items-center justify-between bg-[#080a0c]">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#00ff66]" />
            <span className="font-bold text-sm text-[#d1fae5]">EVENT TELEMETRY DETAILS</span>
            {event.is_simulated && (
              <span className="px-1.5 py-0.5 text-[10px] bg-purple-500/20 text-purple-400 border border-purple-500/40 rounded">
                SIMULATED
              </span>
            )}
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-[#64748b] hover:text-[#d1fae5] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto terminal-scroll">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-[#080a0c] border border-[#1c2530] rounded">
            <div>
              <span className="text-[10px] text-[#64748b] block">EVENT ID:</span>
              <span className="text-[#94a3b8] break-all">{event.id}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">TIMESTAMP:</span>
              <span className="text-[#d1fae5]">{formatDate(event.timestamp)}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">EVENT TYPE:</span>
              <span className="text-[#00ff66] font-bold">{event.event_type}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">SEVERITY:</span>
              <StatusBadge label={event.severity.toUpperCase()} severity={event.severity} />
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">SOURCE COLLECTOR:</span>
              <span className="text-[#06b6d4]">{event.source}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">STATUS:</span>
              <span className="text-[#94a3b8]">{event.collection_status}</span>
            </div>
          </div>

          {/* Process Metadata if available */}
          {(event.process_name || event.pid) && (
            <div className="p-3 bg-[#080a0c] border border-[#1c2530] rounded space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-[#06b6d4] font-bold">
                <Cpu className="w-3.5 h-3.5" />
                <span>PROCESS CONTEXT</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div><span className="text-[#64748b]">Process Name:</span> {event.process_name || 'N/A'}</div>
                <div><span className="text-[#64748b]">PID:</span> {event.pid || 'N/A'}</div>
                <div><span className="text-[#64748b]">Parent PID:</span> {event.parent_pid || 'N/A'}</div>
                <div className="col-span-2 break-all"><span className="text-[#64748b]">Executable:</span> {event.executable_path || 'N/A'}</div>
              </div>
            </div>
          )}

          {/* File Metadata if available */}
          {event.relative_path && (
            <div className="p-3 bg-[#080a0c] border border-[#1c2530] rounded space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-[#f59e0b] font-bold">
                <FileText className="w-3.5 h-3.5" />
                <span>FILESYSTEM CONTEXT</span>
              </div>
              <div className="text-[11px] break-all">
                <span className="text-[#64748b]">Relative Path:</span> {event.relative_path}
              </div>
            </div>
          )}

          {/* Raw Evidence Payload */}
          <div className="space-y-1">
            <span className="text-[10px] text-[#64748b] block uppercase">EVIDENCE PAYLOAD (JSON):</span>
            <pre className="p-3 bg-[#080a0c] border border-[#1c2530] rounded text-[#94a3b8] text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {JSON.stringify(event.evidence, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="h-10 px-4 border-t border-[#1c2530] flex items-center justify-end bg-[#080a0c]">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#1c2530] hover:bg-[#283545] text-[#d1fae5] rounded text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
