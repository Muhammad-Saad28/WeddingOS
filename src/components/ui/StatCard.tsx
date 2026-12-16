import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  accent?: 'maroon' | 'gold' | 'emerald' | 'amber' | 'default';
}

const accentBorders = {
  maroon: 'border-l-4 border-l-[#681F36]',
  gold: 'border-l-4 border-l-[#C5A36A]',
  emerald: 'border-l-4 border-l-emerald-600',
  amber: 'border-l-4 border-l-amber-600',
  default: '',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accent = 'default',
}) => {
  return (
    <Card className={`${accentBorders[accent]} hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#82747A]">
            {label}
          </p>
          <p className="font-serif text-2xl font-semibold text-[#30232A] mt-1.5 truncate">
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-[#82747A] mt-1 truncate">{subtext}</p>
          )}
        </div>
        {icon && (
          <div className="p-2.5 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE] text-[#681F36] shrink-0">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};
