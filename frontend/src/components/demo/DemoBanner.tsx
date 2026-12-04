import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface DemoBannerProps {
  onReset: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ onReset }) => {
  return (
    <div className="bg-purple-950/40 border-b border-purple-500/40 px-4 py-1.5 flex items-center justify-between font-mono text-xs select-none">
      <div className="flex items-center gap-2 text-purple-300">
        <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
        <span className="font-bold tracking-wider">[DEMO MODE ACTIVE]</span>
        <span className="text-[#94a3b8] text-[11px] hidden md:inline">
          Telemetry stream contains isolated, synthetic test fixtures. All evidence is marked [SIMULATED].
        </span>
      </div>

      <button
        onClick={onReset}
        className="px-2 py-0.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded text-[11px] flex items-center gap-1 transition-colors"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Reset Demo Telemetry</span>
      </button>
    </div>
  );
};
