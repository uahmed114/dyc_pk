
import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PracticeArea {
  id: string;
  name: string;
}

interface LawyerFilterPanelProps {
  practiceAreas: PracticeArea[];
  selectedAreas: string[];
  sortOption: string;
  onAreaToggle: (areaId: string) => void;
  onSortChange: (value: string) => void;
  isMobile?: boolean;
}

export const LawyerFilterPanel = ({
  practiceAreas,
  selectedAreas,
  sortOption,
  onAreaToggle,
  onSortChange,
  isMobile = false
}: LawyerFilterPanelProps) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="font-bold text-lg mb-4">Filters</h3>
      
      <div className="mb-6">
        <h4 className="font-semibold mb-3">Practice Areas</h4>
        <ScrollArea className={isMobile ? "h-[200px]" : "h-[300px] pr-4"}>
          <div className={isMobile ? "grid grid-cols-2 gap-2 pr-2" : "space-y-2 pr-2"}>
            {practiceAreas.map(area => (
              <div key={area.id} className="flex items-center">
                <Checkbox 
                  id={`${isMobile ? 'mobile-' : ''}area-${area.id}`} 
                  checked={selectedAreas.includes(area.id)}
                  onCheckedChange={() => onAreaToggle(area.id)}
                />
                <Label htmlFor={`${isMobile ? 'mobile-' : ''}area-${area.id}`} className="ml-2 text-sm">
                  {area.name}
                </Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
      
      <div>
        <h4 className="font-semibold mb-3">Sort By</h4>
        <Select value={sortOption} onValueChange={onSortChange}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="experience">Most Experienced</SelectItem>
            <SelectItem value="reviews">Most Reviews</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
