import React from 'react';
import { AdUnit } from './AdUnit';

interface InContentAdProps {
  page: string;
  className?: string;
}

export const InContentAd: React.FC<InContentAdProps> = ({ page, className = '' }) => {
  return (
    <div className={`w-full flex justify-center my-6 ${className}`}>
      <AdUnit 
        adType="in-content" 
        position="middle" 
        page={page}
        className="max-w-2xl w-full"
      />
    </div>
  );
};