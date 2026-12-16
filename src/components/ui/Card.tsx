import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  return (
    <div
      style={{
        backgroundImage: "linear-gradient(rgba(255, 252, 248, 0.88), rgba(255, 252, 248, 0.92)), url('/11.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className={`bg-[#FFFCF8] border border-[#E8DCCE] rounded-2xl shadow-[0_2px_12px_rgba(67,19,35,0.04)] ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
    <div>
      <h3 className="font-serif text-lg font-semibold text-[#30232A]">{title}</h3>
      {subtitle && <p className="text-xs text-[#82747A] mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
