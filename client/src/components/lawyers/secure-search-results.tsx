
import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { LawyerCard, LawyerProfile } from '@/components/lawyers/lawyer-card';
import { Button } from '@/components/ui/button';

import { ErrorBoundary } from '@/components/ui/error-boundary';
import { useStandardizedPracticeAreas } from '@/hooks/use-standardized-practice-areas';
import { logSecurityEvent } from '@/utils/security-enhanced';

interface SecureSearchResultsProps {
  isLoading: boolean;
  lawyers: LawyerProfile[];
  practiceAreas?: any[];
  validationErrors?: string[];
}

export const SecureSearchResults = ({
  isLoading,
  lawyers,
  practiceAreas = [],
  validationErrors = []
}: SecureSearchResultsProps) => {
  const { data: standardizedPracticeAreas, isLoading: practiceAreasLoading } = useStandardizedPracticeAreas(12);

  // Log search result display
  React.useEffect(() => {
    if (!isLoading && lawyers.length > 0) {
      logSecurityEvent('search_results_displayed', undefined, {
        resultCount: lawyers.length,
        hasValidationErrors: validationErrors.length > 0
      });
    }
  }, [isLoading, lawyers.length, validationErrors.length]);

  // Show validation errors if any
  if (validationErrors.length > 0) {
    return (
      <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
        <h3 className="text-red-800 font-semibold mb-2">Search Validation Errors</h3>
        <ul className="text-red-700 text-sm space-y-1">
          {validationErrors.map((error, index) => (
            <li key={index}>• {error}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow text-center">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-brand-600" />
        <p className="text-sm text-gray-600">Loading search results...</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
          {/* Standardized Practice Areas */}
          {standardizedPracticeAreas && standardizedPracticeAreas.length > 0 && (
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h2 className="text-lg font-bold mb-3">Popular Practice Areas</h2>
              {practiceAreasLoading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-gray-600">Loading practice areas...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {standardizedPracticeAreas.map(area => (
                    <Link 
                      key={area.slug}
                      to={`/practice-areas?area=${encodeURIComponent(area.slug)}`}
                      className="p-3 border rounded-md hover:bg-gray-50 transition-colors"
                      onClick={() => logSecurityEvent('practice_area_clicked', undefined, { area: area.name })}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{area.name}</span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {area.count}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Lawyers */}
          {lawyers.length > 0 ? (
            <div>
              <h2 className="text-lg font-bold mb-3">Lawyers ({lawyers.length})</h2>
              <div className="space-y-3">
                {lawyers.map(lawyer => (
                  <ErrorBoundary key={lawyer.id}>
                    <LawyerCard lawyer={lawyer} />
                  </ErrorBoundary>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg text-center">
              <h3 className="text-lg font-semibold mb-2">No results found</h3>
              <p className="text-gray-600 text-sm mb-4">
                Try different keywords or browse our practice areas.
              </p>
              <Link to="/practice-areas">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => logSecurityEvent('browse_practice_areas_clicked')}
                >
                  Browse Practice Areas
                </Button>
              </Link>
            </div>
          )}
      </div>
    </ErrorBoundary>
  );
};
