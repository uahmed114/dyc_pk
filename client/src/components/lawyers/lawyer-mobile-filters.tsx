
import React from 'react';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import { EnhancedFilterPanel } from './enhanced-filter-panel';

interface EnhancedPracticeArea {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  count?: number;
  source: 'standardized' | 'v2_extracted' | 'v2_manual' | 'bio_extracted' | 'static' | 'database_clean';
}

interface StateData {
  code: string;
  name: string;
  lawyerCount: number;
}

interface LawyerMobileFiltersProps {
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  practiceAreas: EnhancedPracticeArea[];
  states?: StateData[];
  selectedAreas: string[];
  selectedStates?: string[];
  sortOption: string;
  experienceRange?: [number, number];
  selectedGender?: string;
  onAreaToggle: (areaId: string) => void;
  onStateToggle?: (stateCode: string) => void;
  onSortChange: (value: string) => void;
  onExperienceChange?: (range: [number, number]) => void;
  onGenderChange?: (gender: string | undefined) => void;
  onClearFilters?: () => void;
}

export const LawyerMobileFilters = ({
  showFilters,
  setShowFilters,
  practiceAreas,
  states,
  selectedAreas,
  selectedStates,
  sortOption,
  experienceRange,
  selectedGender,
  onAreaToggle,
  onStateToggle,
  onSortChange,
  onExperienceChange,
  onGenderChange,
  onClearFilters
}: LawyerMobileFiltersProps) => {
  return (
    <div className="lg:hidden mb-4">
      <Button
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={() => setShowFilters(!showFilters)}
      >
        <Filter className="h-4 w-4" />
        {showFilters ? 'Hide Filters' : 'Show Filters'}
      </Button>
      
      {showFilters && (
        <div className="mt-4">
          <EnhancedFilterPanel
            practiceAreas={practiceAreas}
            states={states}
            selectedAreas={selectedAreas}
            selectedStates={selectedStates}
            sortOption={sortOption}
            experienceRange={experienceRange || [0, 50]}
            selectedGender={selectedGender}
            onAreaToggle={onAreaToggle}
            onStateToggle={onStateToggle}
            onSortChange={onSortChange}
            onExperienceChange={onExperienceChange}
            onGenderChange={onGenderChange}
            onClearFilters={onClearFilters}
            isMobile={true}
          />
        </div>
      )}
    </div>
  );
};
