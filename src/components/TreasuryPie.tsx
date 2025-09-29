import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useDAOStore } from '../state/store';

// Modern, theme-aware color palette
const COLORS = [
  'var(--accent-primary)',
  'var(--success)', 
  'var(--accent-secondary)',
  '#0ea5e9',
  '#f59e0b'
];

export const TreasuryPie: React.FC = () => {
  const { treasury } = useDAOStore();
  
  // Get CSS custom property values for tooltip styling
  const tooltipStyle = {
    background: 'var(--panel-bg)',
    border: '1px solid var(--panel-border)',
    borderRadius: '8px',
    fontSize: 12,
    color: 'var(--text-primary)',
    boxShadow: 'var(--panel-shadow)',
    backdropFilter: 'blur(20px)',
  };
  
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={treasury} dataKey="percent" nameKey="asset" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {treasury.map((_,i)=>(<Cell key={i} fill={COLORS[i%COLORS.length]} />))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
