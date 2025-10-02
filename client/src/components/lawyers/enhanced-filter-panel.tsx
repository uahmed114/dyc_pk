
import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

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

interface EnhancedFilterPanelProps {
  practiceAreas: EnhancedPracticeArea[];
  selectedAreas: string[];
  states?: StateData[];
  selectedStates?: string[];
  sortOption: string;
  experienceRange: [number, number];
  selectedGender?: string;
  onAreaToggle: (areaId: string) => void;
  onStateToggle?: (stateCode: string) => void;
  onSortChange: (value: string) => void;
  onExperienceChange: (range: [number, number]) => void;
  onGenderChange: (gender: string | undefined) => void;
  onClearFilters?: () => void;
  isMobile?: boolean;
  isLoading?: boolean;
}

export const EnhancedFilterPanel = ({
  practiceAreas,
  selectedAreas,
  states = [],
  selectedStates = [],
  sortOption,
  experienceRange,
  selectedGender,
  onAreaToggle,
  onStateToggle,
  onSortChange,
  onExperienceChange,
  onGenderChange,
  onClearFilters,
  isMobile = false
}: EnhancedFilterPanelProps) => {
  const { t } = useTranslation();
  const hasActiveFilters = selectedAreas.length > 0 || selectedStates.length > 0 || 
    experienceRange[0] > 0 || experienceRange[1] < 50 || 
    (selectedGender && selectedGender !== 'all');
  return (
    <div className="space-y-4">
      {/* Clear Filters */}
      {hasActiveFilters && onClearFilters && (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onClearFilters}
          className="w-full"
        >
          {t('filters.clearAll')}
        </Button>
      )}

      {/* Sort Options */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">{t('filters.sortBy')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={sortOption} onValueChange={onSortChange}>
            <SelectTrigger>
              <SelectValue placeholder={t('filters.sortBy')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">{t('filters.sort.relevance')}</SelectItem>
              <SelectItem value="rating">{t('filters.sort.rating')}</SelectItem>
              <SelectItem value="experience">{t('filters.sort.experience')}</SelectItem>
              <SelectItem value="reviews">{t('filters.sort.reviews')}</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Practice Areas */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            {t('filters.practiceAreas')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className={isMobile ? "h-[200px]" : "h-[300px] pr-4"}>
            <div className={isMobile ? "grid grid-cols-1 gap-2 pr-2" : "space-y-2 pr-2"}>
              {practiceAreas.map(area => (
                <div key={area.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`${isMobile ? 'mobile-' : ''}area-${area.id}`} 
                    checked={selectedAreas.includes(area.id)}
                    onCheckedChange={() => onAreaToggle(area.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <Label 
                      htmlFor={`${isMobile ? 'mobile-' : ''}area-${area.id}`} 
                      className="text-xs leading-tight cursor-pointer flex items-center justify-between"
                    >
                      <span className="truncate">{area.name}</span>
                      <div className="flex items-center gap-1 ml-2">
                        {area.count && (
                          <Badge variant="secondary" className="text-xs px-1 py-0">
                            {area.count}
                          </Badge>
                        )}
                      </div>
                    </Label>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* States Filter */}
      {states.length > 0 && onStateToggle && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              {t('filters.states')} ({selectedStates.length > 0 ? `${selectedStates.length} ${t('filters.selected')}` : t('filters.all')})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className={isMobile ? "h-[200px]" : "h-[300px] pr-4"}>
              <div className={isMobile ? "grid grid-cols-1 gap-2 pr-2" : "space-y-2 pr-2"}>
                {states.map(state => (
                  <div key={state.code} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`${isMobile ? 'mobile-' : ''}state-${state.code}`} 
                      checked={selectedStates.includes(state.code)}
                      onCheckedChange={() => onStateToggle(state.code)}
                    />
                    <div className="flex-1 min-w-0">
                      <Label 
                        htmlFor={`${isMobile ? 'mobile-' : ''}state-${state.code}`} 
                        className="text-xs leading-tight cursor-pointer flex items-center justify-between"
                      >
                        <span className="truncate">{state.name}</span>
                        <div className="flex items-center gap-1 ml-2">
                          <Badge variant="secondary" className="text-xs px-1 py-0">
                            {state.lawyerCount.toLocaleString()}
                          </Badge>
                        </div>
                      </Label>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Experience Range */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">{t('filters.yearsOfExperience')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="px-2">
            <Slider
              value={experienceRange}
              onValueChange={(value) => onExperienceChange(value as [number, number])}
              min={0}
              max={50}
              step={1}
              className="w-full"
            />
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>{experienceRange[0]} {t('filters.years')}</span>
            <span>{experienceRange[1]} {t('filters.years')}</span>
          </div>
        </CardContent>
      </Card>

      {/* Gender Filter */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">{t('filters.gender')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedGender || 'all'} onValueChange={(value) => onGenderChange(value === 'all' ? undefined : value)}>
            <SelectTrigger>
              <SelectValue placeholder={t('filters.gender.any')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('filters.gender.any')}</SelectItem>
              <SelectItem value="Male">{t('filters.gender.male')}</SelectItem>
              <SelectItem value="Female">{t('filters.gender.female')}</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
    </div>
  );
};
