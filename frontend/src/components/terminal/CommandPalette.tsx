import React from 'react';
import { TERMINAL_SUGGESTIONS } from '../../utils/constants';

interface CommandPaletteProps {
  onSelectCommand: (cmd: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onSelectCommand }) => {
  return (
    <div className="p-2 bg-[#080a0c] border-b border-[#1c2530] flex items-center gap-2 overflow-x-auto terminal-scroll select-none">
      <span className="text-[10px] text-[#64748b] font-mono whitespace-nowrap pl-1">QUICK CMDS:</span>
      {TERMINAL_SUGGESTIONS.map((cmd) => (
        <button
          key={cmd}
          onClick={() => onSelectCommand(cmd)}
          className="px-2 py-0.5 text-xs font-mono bg-[#0e1217] hover:bg-[#00ff66]/10 text-[#94a3b8] hover:text-[#00ff66] border border-[#1c2530] hover:border-[#00ff66]/30 rounded whitespace-nowrap transition-colors"
        >
          {cmd}
        </button>
      ))}
    </div>
  );
};
