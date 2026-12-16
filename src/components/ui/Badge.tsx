import React from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'maroon' | 'gold' | 'info';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[#F1E8DB] text-[#30232A] border-[#E8DCCE]',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  maroon: 'bg-[#681F36]/10 text-[#681F36] border-[#681F36]/20',
  gold: 'bg-[#C5A36A]/15 text-[#7A5C28] border-[#C5A36A]/30',
  info: 'bg-sky-50 text-sky-800 border-sky-200',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}> = ({ children, variant = 'default', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
