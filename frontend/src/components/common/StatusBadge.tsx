import React from 'react';
import { getSeverityColor } from '../../utils/formatters';

interface StatusBadgeProps {
  label: string;
  severity?: string;
  pulsing?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, severity = 'info', pulsing = false }) => {
  const colors = getSeverityColor(severity);

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-mono font-medium border ${colors.bg} ${colors.text} ${colors.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current ${pulsing ? 'animate-ping' : ''}`} />
      {label}
    </span>
  );
};
