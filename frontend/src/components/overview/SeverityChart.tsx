import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SeverityChartProps {
  data: { severity: string; count: number }[];
}

const SEVERITY_COLORS: Record<string, string> = {
  info: '#00ff66',
  low: '#06b6d4',
  medium: '#f59e0b',
  high: '#ff2a4b',
  critical: '#dc2626'
};

export const SeverityChart: React.FC<SeverityChartProps> = ({ data }) => {
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="severity" 
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} 
            axisLine={{ stroke: '#1c2530' }}
            tickLine={false}
          />
          <YAxis 
            allowDecimals={false} 
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} 
            axisLine={{ stroke: '#1c2530' }}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#0e1217', 
              borderColor: '#1c2530', 
              fontFamily: 'monospace',
              fontSize: '12px',
              borderRadius: '4px' 
            }}
            itemStyle={{ color: '#00ff66' }}
            cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.severity.toLowerCase()] || '#00ff66'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
