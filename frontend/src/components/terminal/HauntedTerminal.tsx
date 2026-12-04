import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Ghost, Trash2 } from 'lucide-react';
import { CommandPalette } from './CommandPalette';
import { api } from '../../services/api';
import { NormalizedEvent } from '../../types/events';
import { formatTime } from '../../utils/formatters';

interface TerminalEntry {
  id: string;
  command: string;
  output: string;
  exitCode: number;
  timestamp: string;
}

interface HauntedTerminalProps {
  recentEvents: NormalizedEvent[];
  onPlayKeypress?: () => void;
  onPlaySuccess?: () => void;
  onPlayAlert?: () => void;
}

export const HauntedTerminal: React.FC<HauntedTerminalProps> = ({
  recentEvents,
  onPlayKeypress,
  onPlaySuccess,
  onPlayAlert
}) => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      command: 'status',
      output: '[SYSTEM TELEMETRY STATUS]\nWorkspace Directory : ./demo/sandbox\nAllowed Operations  : Read-Only Constrained Execution\nSecurity Mode       : Zero-Shell-Execution Sandbox\nType "help" to display permitted commands.',
      exitCode: 0,
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    }
  ]);
  const [cmdHistoryList, setCmdHistoryList] = useState<string[]>(['status']);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isExecuting, setIsExecuting] = useState(false);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isExecuting]);

  const handleCommandSubmit = async (cmdToRun?: string) => {
    const rawCmd = (cmdToRun !== undefined ? cmdToRun : inputVal).trim();
    if (!rawCmd || isExecuting) return;

    if (rawCmd.toLowerCase() === 'clear') {
      setHistory([]);
      setInputVal('');
      setHistoryIdx(-1);
      return;
    }

    setIsExecuting(true);
    setInputVal('');
    setCmdHistoryList(prev => [...prev, rawCmd]);
    setHistoryIdx(-1);

    try {
      const res = await api.executeTerminalCommand(rawCmd);
      if (res.exit_code === 0) {
        onPlaySuccess?.();
      } else {
        onPlayAlert?.();
      }

      setHistory(prev => [
        ...prev,
        {
          id: res.event_id || Math.random().toString(),
          command: rawCmd,
          output: res.output,
          exitCode: res.exit_code,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        }
      ]);
    } catch (err: any) {
      onPlayAlert?.();
      setHistory(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          command: rawCmd,
          output: `Command execution failure: ${err.message}`,
          exitCode: 1,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        }
      ]);
    } finally {
      setIsExecuting(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onPlayKeypress?.();

    if (e.key === 'Enter') {
      handleCommandSubmit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistoryList.length > 0) {
        const nextIdx = historyIdx === -1 ? cmdHistoryList.length - 1 : Math.max(0, historyIdx - 1);
        setHistoryIdx(nextIdx);
        setInputVal(cmdHistoryList[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx !== -1) {
        const nextIdx = historyIdx + 1;
        if (nextIdx >= cmdHistoryList.length) {
          setHistoryIdx(-1);
          setInputVal('');
        } else {
          setHistoryIdx(nextIdx);
          setInputVal(cmdHistoryList[nextIdx]);
        }
      }
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Main Terminal Column */}
      <div className="flex-1 flex flex-col bg-[#080a0c] border-r border-[#1c2530]">
        {/* Terminal Header */}
        <div className="h-10 px-4 bg-[#0e1217] border-b border-[#1c2530] flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-4 h-4 text-[#00ff66]" />
            <span className="text-xs font-mono font-bold text-[#d1fae5]">HAUNTED TERMINAL // CONSTRAINED CONSOLE</span>
            <span className="text-[10px] px-1.5 py-0.2 bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 rounded">
              READ-ONLY SANDBOX
            </span>
          </div>

          <button
            onClick={() => setHistory([])}
            title="Clear Terminal Display"
            className="p-1 text-[#64748b] hover:text-[#d1fae5] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Command suggestions palette */}
        <CommandPalette onSelectCommand={(cmd) => handleCommandSubmit(cmd)} />

        {/* Terminal Scroll Area */}
        <div 
          onClick={() => inputRef.current?.focus()}
          className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-4 terminal-scroll bg-[#080a0c]"
        >
          {history.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="flex items-center gap-2 text-[#64748b]">
                <span className="text-[#00ff66] font-bold text-glow-green">phantom@machine:~$</span>
                <span className="text-[#d1fae5] font-semibold">{entry.command}</span>
                <span className="text-[10px] ml-auto">[{entry.timestamp}]</span>
              </div>
              <pre className={`p-2.5 rounded whitespace-pre-wrap leading-relaxed ${
                entry.exitCode === 0 
                  ? 'bg-[#0e1217] text-[#94a3b8] border border-[#1c2530]' 
                  : 'bg-[#ff2a4b]/10 text-[#ff2a4b] border border-[#ff2a4b]/30'
              }`}>
                {entry.output}
              </pre>
            </div>
          ))}

          {/* Prompt input row */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[#00ff66] font-bold text-glow-green whitespace-nowrap">
              phantom@machine:~$
            </span>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isExecuting}
              placeholder="type a command ('help' for allowable set)..."
              className="flex-1 bg-transparent text-[#d1fae5] font-mono text-xs outline-none border-none caret-[#00ff66]"
              autoFocus
            />
            {isExecuting && (
              <span className="text-[10px] text-[#00ff66] animate-pulse font-mono">EXECUTING...</span>
            )}
          </div>

          <div ref={terminalEndRef} />
        </div>
      </div>

      {/* Side Column: Live Telemetry Ticker & Ghost Whisper */}
      <div className="w-80 flex flex-col bg-[#080a0c] border-l border-[#1c2530] select-none">
        <div className="h-10 px-3 bg-[#0e1217] border-b border-[#1c2530] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#d1fae5]">
            <Ghost className="w-4 h-4 text-[#00ff66]" />
            <span>LIVE TELEMETRY TICKER</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-ping" />
        </div>

        <div className="flex-1 p-3 overflow-y-auto space-y-2 terminal-scroll text-[11px] font-mono">
          {recentEvents.length === 0 ? (
            <div className="text-center py-8 text-[#64748b]">
              Awaiting system events...
            </div>
          ) : (
            recentEvents.slice(0, 20).map((ev) => (
              <div 
                key={ev.id} 
                className={`p-2 rounded border bg-[#0e1217] ${
                  ev.severity === 'high' ? 'border-[#ff2a4b]/40 text-[#ff2a4b]' :
                  ev.severity === 'medium' ? 'border-[#f59e0b]/40 text-[#f59e0b]' :
                  'border-[#1c2530] text-[#94a3b8]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="uppercase font-bold text-[#d1fae5]">{ev.event_type}</span>
                  <span className="text-[#64748b]">{formatTime(ev.timestamp)}</span>
                </div>
                <div className="mt-1 truncate text-[#d1fae5]">
                  {ev.process_name || ev.relative_path || ev.evidence?.command || 'Activity recorded'}
                </div>
                {ev.is_simulated && (
                  <span className="text-[9px] text-purple-400 font-bold block mt-0.5">[SIMULATED]</span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
