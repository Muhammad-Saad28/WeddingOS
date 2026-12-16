import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#FFFCF8] border border-dashed border-[#E8DCCE] rounded-2xl">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#FAF6EF] border border-[#E8DCCE] flex items-center justify-center text-[#681F36] mb-4">
          {icon}
        </div>
      )}
      <h3 className="font-serif text-lg font-semibold text-[#30232A]">{title}</h3>
      <p className="text-sm text-[#82747A] max-w-md mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
