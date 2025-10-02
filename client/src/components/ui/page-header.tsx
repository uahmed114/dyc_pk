
import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  className?: string;
  variant?: 'default' | 'dark' | 'light';
}

export function PageHeader({ title, description, className, variant = 'default' }: PageHeaderProps) {
  const getDescriptionClasses = () => {
    switch (variant) {
      case 'dark':
        return 'text-white/90 text-lg font-medium';
      case 'light':
        return 'text-gray-700 text-lg font-medium';
      default:
        return 'text-muted-foreground text-lg';
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {description && (
        <p className={getDescriptionClasses()}>{description}</p>
      )}
    </div>
  );
}
