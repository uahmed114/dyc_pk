import React from 'react';
import { AdUnit } from './AdUnit';

interface BannerAdProps {
  position: 'top' | 'middle' | 'bottom';
  page: string;
  className?: string;
}

export const BannerAd: React.FC<BannerAdProps> = ({ position, page, className = '' }) => {
  return (
    <div className={`w-full flex justify-center py-4 ${className}`}>
      <AdUnit 
        adType="banner" 
        position={position} 
        page={page}
        className="max-w-4xl w-full"
      />
    </div>
  );
};