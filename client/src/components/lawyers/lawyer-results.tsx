
import React from 'react';
import { useTranslation } from 'react-i18next';
import { LawyerCard, LawyerProfile } from '@/components/lawyers/lawyer-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Star } from 'lucide-react';
import { useAuth } from '@/contexts/auth/useAuth';

import { ErrorBoundary } from '@/components/ui/error-boundary';
import { LoadMoreButton } from './load-more-button';

interface LawyerResultsProps {
  lawyers: LawyerProfile[];
  isLoading: boolean;
  sortOption: string;
  onSortChange: (value: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  totalCount?: number;
}

export const LawyerResults = ({
  lawyers,
  isLoading,
  sortOption,
  onSortChange,
  onLoadMore,
  hasMore = false,
  totalCount = 0
}: LawyerResultsProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();

  // Separate sponsored and regular lawyers
  const sponsoredLawyers = lawyers.filter(lawyer => lawyer.featured);
  const regularLawyers = lawyers.filter(lawyer => !lawyer.featured);
  
  // Only take up to 2 sponsored lawyers
  const displayedSponsored = sponsoredLawyers.slice(0, 2);
  
  if (isLoading && lawyers.length === 0) {
    return (
      <div className="flex-1">
        <div className="bg-white p-6 rounded-lg text-center">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-brand-600" />
          <p className="text-sm text-gray-600">{t('results.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex-1">
        <div className="bg-white p-3 rounded-lg shadow-sm mb-4 flex justify-between items-center">
          <div className="text-sm">
            {t('results.found', { count: totalCount || lawyers.length })}
            {lawyers.length < totalCount && (
              <span className="text-gray-500 ml-1">
                {t('results.showing', { count: lawyers.length })}
              </span>
            )}
          </div>
          
          {user && (
            <div className="lg:block hidden">
              <Select value={sortOption} onValueChange={onSortChange}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder={t('filters.sortBy')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">{t('filters.sort.rating')}</SelectItem>
                  <SelectItem value="experience">{t('filters.sort.experience')}</SelectItem>
                  <SelectItem value="reviews">{t('filters.sort.reviews')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        
        <div className="space-y-3">
            {/* Sponsored Attorneys Banner */}
            {displayedSponsored.length > 0 && (
              <div className="border-2 border-yellow-400 rounded-lg overflow-hidden bg-yellow-50">
                <div className="bg-yellow-400 text-yellow-900 text-center text-xs py-1 px-3 flex items-center justify-center">
                  <Star className="h-3 w-3 mr-1 fill-yellow-900" />
                  <span className="font-semibold">{t('results.sponsored')}</span>
                </div>
                
                <div className="divide-y divide-yellow-200">
                  {displayedSponsored.map(lawyer => (
                    <ErrorBoundary key={lawyer.id}>
                      <LawyerCard lawyer={lawyer} isSponsored={true} />
                    </ErrorBoundary>
                  ))}
                </div>
              </div>
            )}
            
            {/* Regular Attorneys */}
            {regularLawyers.length > 0 ? (
              <div className="space-y-3">
                {regularLawyers.map(lawyer => (
                  <ErrorBoundary key={lawyer.id}>
                    <LawyerCard lawyer={lawyer} isSponsored={false} />
                  </ErrorBoundary>
                ))}
              </div>
            ) : displayedSponsored.length === 0 && (
              <div className="bg-white p-6 rounded-lg text-center">
                <h3 className="text-lg font-semibold mb-2">{t('results.none.title')}</h3>
                <p className="text-gray-600 text-sm">
                  {t('results.none.description')}
                </p>
              </div>
            )}

            {/* Load More Button */}
            {onLoadMore && lawyers.length > 0 && (
              <LoadMoreButton
                onLoadMore={onLoadMore}
                isLoading={isLoading}
                hasMore={hasMore}
                currentCount={lawyers.length}
                totalCount={totalCount}
              />
            )}

            {/* Loading indicator for pagination */}
            {isLoading && lawyers.length > 0 && (
              <div className="text-center py-4">
                <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2 text-brand-600" />
                <p className="text-sm text-gray-600">{t('results.loadingMore')}</p>
              </div>
            )}
        </div>
      </div>
    </ErrorBoundary>
  );
};
