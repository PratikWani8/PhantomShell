import React, { useState } from 'react';
import { Ghost, Send, AlertCircle, Wrench } from 'lucide-react';
import { PRESET_QUESTIONS } from '../../utils/constants';
import { api } from '../../services/api';
import { Incident } from '../../types/incidents';

interface Message {
  id: string;
  sender: 'user' | 'ghost';
  text: string;
  toolsUsed?: string[];
  evidence?: any[];
  isFallback?: boolean;
  modelUsed?: string;
  timestamp: string;
}

interface AIAssistantProps {
  incidents: Incident[];
  onPlayGhostWhisper?: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ incidents, onPlayGhostWhisper }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ghost',
      text: "THE GHOST:\n\"I am the phantom in your machine. What anomalies do you wish to unravel?\"\n\nOBSERVED:\nDeterministic rules are actively inspecting your workspace boundaries.\n\nRECOMMENDATION:\nSelect a preset query below or inquire directly about observed events.",
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (queryToSend?: string) => {
    const q = (queryToSend !== undefined ? queryToSend : inputVal).trim();
    if (!q || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const res = await api.chat(q, selectedIncidentId || undefined);
      onPlayGhostWhisper?.();

      const ghostMsg: Message = {
        id: Math.random().toString(),
        sender: 'ghost',
        text: res.answer,
        toolsUsed: res.tool_calls,
        evidence: res.evidence_referenced,
        isFallback: res.is_fallback,
        modelUsed: res.model_used,
        timestamp: new Date().toLocaleTimeString([], { hour12: false })
      };
      setMessages((prev) => [...prev, ghostMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'ghost',
          text: `Communication breakdown with the spectral realm: ${err.message}`,
          isFallback: true,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-5xl mx-auto p-4 select-none font-mono text-xs">
      {/* Header & Target selector */}
      <div className="p-3 bg-[#0e1217] border border-[#1c2530] rounded-t-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#00ff66]/10 border border-[#00ff66]/30 rounded">
            <Ghost className="w-5 h-5 text-[#00ff66] animate-pulse-subtle" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#d1fae5]">AI INVESTIGATOR // THE GHOST</div>
            <div className="text-[10px] text-[#64748b]">Constrained Read-Only Agent Harness</div>
          </div>
        </div>

        {/* Focus Incident Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-[#64748b] text-[11px]">Focus Incident:</span>
          <select
            value={selectedIncidentId}
            onChange={(e) => setSelectedIncidentId(e.target.value)}
            className="bg-[#080a0c] border border-[#1c2530] text-[#d1fae5] px-2 py-1 rounded outline-none max-w-xs truncate"
          >
            <option value="">General Telemetry History</option>
            {incidents.map((inc) => (
              <option key={inc.id} value={inc.id}>
                [{inc.severity.toUpperCase()}] {inc.rule_name} (Risk: {inc.risk_score})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Preset Questions Toolbar */}
      <div className="p-2 bg-[#080a0c] border-x border-[#1c2530] flex items-center gap-1.5 overflow-x-auto terminal-scroll">
        <span className="text-[10px] text-[#64748b] whitespace-nowrap pl-1">PRESET QUESTIONS:</span>
        {PRESET_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            disabled={isLoading}
            className="px-2 py-1 text-[11px] bg-[#0e1217] hover:bg-[#00ff66]/10 text-[#94a3b8] hover:text-[#00ff66] border border-[#1c2530] hover:border-[#00ff66]/30 rounded whitespace-nowrap transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 bg-[#080a0c] border-x border-[#1c2530] overflow-y-auto space-y-4 terminal-scroll">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1 text-[10px] text-[#64748b]">
              <span>{m.sender === 'user' ? 'OPERATOR' : 'THE GHOST'}</span>
              <span>[{m.timestamp}]</span>
              {m.modelUsed && (
                <span className="text-[#06b6d4]">({m.modelUsed})</span>
              )}
            </div>

            <div
              className={`max-w-2xl p-3.5 rounded-lg leading-relaxed whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-[#1c2530] text-[#d1fae5] border border-[#283545]'
                  : 'bg-[#0e1217] text-[#d1fae5] border border-[#00ff66]/30 shadow-[0_0_10px_rgba(0,255,102,0.05)]'
              }`}
            >
              {m.text}

              {/* Show Tools Called if any */}
              {m.toolsUsed && m.toolsUsed.length > 0 && (
                <div className="mt-3 pt-2 border-t border-[#1c2530] text-[10px] space-y-1">
                  <div className="flex items-center gap-1 text-[#64748b]">
                    <Wrench className="w-3 h-3 text-[#06b6d4]" />
                    <span>Constrained Harness Tools Invoked:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {m.toolsUsed.map((tool, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 bg-[#080a0c] text-[#06b6d4] border border-[#1c2530] rounded">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Fallback Notice */}
              {m.isFallback && (
                <div className="mt-2 text-[10px] text-[#f59e0b] flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>Generated via Deterministic Fallback (Ollama offline/dormant)</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-[#00ff66] animate-pulse">
            <Ghost className="w-4 h-4 animate-spin" />
            <span>The Ghost is examining telemetry circuits...</span>
          </div>
        )}
      </div>

      {/* Input row */}
      <div className="p-3 bg-[#0e1217] border border-[#1c2530] rounded-b-lg flex items-center gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={isLoading}
          placeholder="Ask The Ghost about observed processes, boundary breaches, or rules..."
          className="flex-1 bg-[#080a0c] border border-[#1c2530] focus:border-[#00ff66]/50 rounded px-3 py-2 text-[#d1fae5] text-xs outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={isLoading || !inputVal.trim()}
          className="px-4 py-2 bg-[#00ff66]/10 hover:bg-[#00ff66]/20 text-[#00ff66] border border-[#00ff66]/30 disabled:opacity-50 rounded flex items-center gap-1.5 font-bold transition-colors"
        >
          <span>Ask</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
