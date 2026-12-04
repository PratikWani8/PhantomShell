import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface RiskMeterProps {
  score: number;
  label: string;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ score, label }) => {
  const getColors = (s: number) => {
    if (s >= 75) return { stroke: '#ff2a4b', text: 'text-[#ff2a4b]', glow: 'shadow-[0_0_15px_rgba(255,42,75,0.4)]' };
    if (s >= 50) return { stroke: '#f59e0b', text: 'text-[#f59e0b]', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.4)]' };
    if (s >= 25) return { stroke: '#06b6d4', text: 'text-[#06b6d4]', glow: 'shadow-[0_0_15px_rgba(6,182,212,0.4)]' };
    return { stroke: '#00ff66', text: 'text-[#00ff66]', glow: 'shadow-[0_0_15px_rgba(0,255,102,0.4)]' };
  };

  const colors = getColors(score);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-[#0e1217] border border-[#1c2530] rounded-lg">
      <div className="flex items-center gap-2 mb-2 text-xs font-mono text-[#64748b]">
        {score >= 50 ? <ShieldAlert className="w-4 h-4 text-[#ff2a4b]" /> : <ShieldCheck className="w-4 h-4 text-[#00ff66]" />}
        <span>HIGHEST THREAT SCORE</span>
      </div>

      <div className="relative flex items-center justify-center my-2">
        <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="#1c2530"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke={colors.stroke}
            strokeWidth="8"
            strokeDasharray={251.2}
            strokeDashoffset={251.2 - (251.2 * score) / 100}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-2xl font-bold font-mono ${colors.text}`}>{score}</span>
          <span className="text-[10px] text-[#64748b]">/ 100</span>
        </div>
      </div>

      <div className="mt-1 text-center">
        <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold uppercase border ${colors.text} border-current/30 bg-current/10`}>
          {label} RISK
        </span>
      </div>
    </div>
  );
};
