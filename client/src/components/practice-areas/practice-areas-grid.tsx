
import React from 'react';
import { PracticeArea } from '@/services/practiceAreas/practiceAreasService';
import { PracticeAreaCard } from './practice-area-card';

interface PracticeAreasGridProps {
  areas: PracticeArea[];
}

export const PracticeAreasGrid: React.FC<PracticeAreasGridProps> = ({ areas }) => {
  if (!areas.length) {
    return (
      <div className="text-center py-8">
        <p className="text-lg text-gray-600">No practice areas found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {areas.map((area) => (
        <PracticeAreaCard key={area.id} area={area} />
      ))}
    </div>
  );
};
