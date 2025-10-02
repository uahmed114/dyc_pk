
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
interface LawyerSearchFormProps {
  searchTerm: string;
  locationTerm?: string;
  onSearchTermChange: (value: string) => void;
  onLocationTermChange?: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  showLocation?: boolean;
}

export const LawyerSearchForm = ({
  searchTerm,
  locationTerm = '',
  onSearchTermChange,
  onLocationTermChange,
  onSubmit,
  showLocation = true
}: LawyerSearchFormProps) => {
  const { t } = useTranslation();
  return (
    <form onSubmit={onSubmit} className="bg-card p-4 rounded-lg shadow-sm border flex flex-col md:flex-row gap-4">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          className="pl-10 h-12"
          placeholder={t('searchForm.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
        />
      </div>
      
      {showLocation && (
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            className="pl-10 h-12"
            placeholder={t('searchForm.locationPlaceholder')}
            value={locationTerm}
            onChange={(e) => onLocationTermChange && onLocationTermChange(e.target.value)}
          />
        </div>
      )}
      
      <Button type="submit" className="h-12 px-8">
        {t('searchForm.cta')}
      </Button>
    </form>
  );
};
