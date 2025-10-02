import React from 'react';
import { AdUnit } from './AdUnit';

interface SidebarAdProps {
  position: 'left' | 'right';
  page: string;
  className?: string;
  sticky?: boolean;
}

export const SidebarAd: React.FC<SidebarAdProps> = ({ 
  position, 
  page, 
  className = '',
  sticky = false 
}) => {
  const stickyClass = sticky ? 'sticky top-20' : '';
  
  return (
    <div className={`w-full ${stickyClass} ${className}`}>
      <AdUnit 
        adType="sidebar" 
        position={position} 
        page={page}
        className="w-full max-w-sm"
      />
    </div>
  );
};