import React, { useState } from 'react';
import { X, Sparkles, Play, Dices, RotateCcw } from 'lucide-react';
import { api } from '../../services/api';

interface DemoControlsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDemoExecuted: () => void;
}

export const DemoControlsModal: React.FC<DemoControlsModalProps> = ({
  isOpen,
  onClose,
  onDemoExecuted
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const handleRunCurated = async () => {
    setIsRunning(true);
    setStatusMsg('Executing curated 7-step telemetry attack simulation...');
    try {
      const res = await api.runCuratedDemo();
      setStatusMsg(`Success: ${res.message}`);
      onDemoExecuted();
    } catch (e: any) {
      setStatusMsg(`Error: ${e.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunRandom = async () => {
    setIsRunning(true);
    setStatusMsg('Generating randomized template event...');
    try {
      const res = await api.runRandomDemo();
      setStatusMsg(`Success: ${res.message}`);
      onDemoExecuted();
    } catch (e: any) {
      setStatusMsg(`Error: ${e.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = async () => {
    setIsRunning(true);
    setStatusMsg('Purging simulated fixtures from local database...');
    try {
      const res = await api.resetDemoData();
      setStatusMsg(`Reset complete: Purged ${res.cleared_events} events and ${res.cleared_incidents} incidents.`);
      onDemoExecuted();
    } catch (e: any) {
      setStatusMsg(`Error: ${e.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-mono select-none">
      <div className="w-full max-w-xl bg-[#0e1217] border border-purple-500/40 rounded-lg shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="h-12 px-4 border-b border-[#1c2530] flex items-center justify-between bg-[#080a0c]">
          <div className="flex items-center gap-2 text-purple-400">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span className="font-bold text-sm text-[#d1fae5]">DEMO MODE // HACKATHON EVALUATOR</span>
          </div>
          <button onClick={onClose} className="p-1 text-[#64748b] hover:text-[#d1fae5] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-[#94a3b8] leading-relaxed">
            Demo Mode injects curated synthetic events into the deterministic detection pipeline. This enables immediate evaluation of deterministic rule triggers, risk scoring, and local Ghost AI commentary without requiring actual offensive tools or damaging the operating system.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {/* Curated Demo */}
            <div className="p-3 bg-[#080a0c] border border-purple-500/30 rounded-lg flex flex-col justify-between space-y-2">
              <div>
                <div className="font-bold text-purple-300 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5" />
                  <span>Curated Scenario Sequence</span>
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">
                  Executes a structured sequence: Benign build activity, File Burst spike, Boundary escape, Sensitive credential probe, and Offensive tool spawn.
                </p>
              </div>
              <button
                onClick={handleRunCurated}
                disabled={isRunning}
                className="w-full py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded font-bold transition-colors disabled:opacity-50"
              >
                Run Curated Demo
              </button>
            </div>

            {/* Random Template Event */}
            <div className="p-3 bg-[#080a0c] border border-[#1c2530] rounded-lg flex flex-col justify-between space-y-2">
              <div>
                <div className="font-bold text-[#06b6d4] flex items-center gap-1.5">
                  <Dices className="w-3.5 h-3.5" />
                  <span>Randomized Event</span>
                </div>
                <p className="text-[11px] text-[#64748b] mt-1">
                  Generates an individual randomized simulated event from verified templates to demonstrate varied alerts and risk scorings.
                </p>
              </div>
              <button
                onClick={handleRunRandom}
                disabled={isRunning}
                className="w-full py-2 bg-[#06b6d4]/10 hover:bg-[#06b6d4]/20 text-[#06b6d4] border border-[#06b6d4]/30 rounded font-bold transition-colors disabled:opacity-50"
              >
                Inject Random Event
              </button>
            </div>
          </div>

          {/* Reset Demo Data Button */}
          <div className="pt-2">
            <button
              onClick={handleReset}
              disabled={isRunning}
              className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-[#ff2a4b] border border-red-500/30 rounded font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset & Purge Simulated Data Only</span>
            </button>
          </div>

          {/* Status Message Area */}
          {statusMsg && (
            <div className="p-2.5 bg-[#080a0c] border border-[#1c2530] rounded text-[11px] text-[#00ff66] break-all">
              {statusMsg}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="h-10 px-4 border-t border-[#1c2530] flex items-center justify-between bg-[#080a0c] text-[10px] text-[#64748b]">
          <span>All fixtures are tagged is_simulated=true</span>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-[#d1fae5]">Close</button>
        </div>
      </div>
    </div>
  );
};
