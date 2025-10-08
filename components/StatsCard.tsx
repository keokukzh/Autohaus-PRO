
import React from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-card p-6 rounded-xl shadow-sm border border-gray-200/80 flex items-center space-x-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className={`rounded-full p-3`} style={{ backgroundColor: color + '1A' }}>
        <div style={{ color: color }}>{icon}</div>
      </div>
      <div>
        <p className="text-sm text-text-secondary font-medium">{title}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;