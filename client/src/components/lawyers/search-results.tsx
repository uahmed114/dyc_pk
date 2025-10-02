
import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2, AlertCircle } from 'lucide-react';
import { LawyerCard, LawyerProfile } from '@/components/lawyers/lawyer-card';
import { Button } from '@/components/ui/button';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { PaginationControls } from '@/components/pagination/pagination-controls';

interface SearchResultsProps {
  isLoading: boolean;
  lawyers: LawyerProfile[];
  hasMore?: boolean;
  onLoadMore?: () => void;
  sortOption?: string;
  onSortChange?: (option: string) => void;
  totalCount?: number;
  error?: string | null;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

export const SearchResults = ({
  isLoading,
  lawyers,
  error,
  totalCount = 0,
  currentPage = 1,
  totalPages = 1,
  onPageChange
}: SearchResultsProps) => {

  // Show error state
  if (error) {
    return (
      <div className="bg-card p-6 rounded-lg shadow-sm border text-center">
        <AlertCircle className="h-6 w-6 text-destructive mx-auto mb-3" />
        <h3 className="text-lg font-semibold mb-2 text-foreground">Error Loading Lawyers</h3>
        <p className="text-sm text-muted-foreground mb-4">{error}</p>
        <Button onClick={() => window.location.reload()} variant="outline" size="sm">
          Try Again
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-card p-6 rounded-lg shadow-sm border text-center">
        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-primary" />
        <p className="text-sm text-muted-foreground">Loading search results...</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Results Header */}
        {lawyers.length > 0 && (
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">
              {totalCount > 0 ? `${totalCount.toLocaleString()} Lawyers Found` : `${lawyers.length} Lawyers`}
            </h2>
            {totalPages > 1 && (
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
            )}
          </div>
        )}
        
        {/* Lawyers List */}
        {lawyers.length > 0 ? (
          <div className="space-y-3">
             {lawyers.map(lawyer => {
               const profileUrl = `/lawyers/${encodeURIComponent(lawyer.id)}`;
               console.log('🔗 Generated profile URL for', lawyer.name, ':', profileUrl);
               return (
                 <ErrorBoundary key={lawyer.id}>
                   <LawyerCard 
                     lawyer={lawyer} 
                     linkTo={profileUrl}
                   />
                 </ErrorBoundary>
               );
             })}
          </div>
        ) : !isLoading ? (
          <div className="bg-card p-6 rounded-lg border text-center">
            <h3 className="text-lg font-semibold mb-2 text-foreground">No results found</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Try different keywords or browse our practice areas.
            </p>
            <Link to="/practice-areas">
              <Button variant="outline" size="sm">Browse Practice Areas</Button>
            </Link>
          </div>
        ) : null}

        {/* Pagination */}
        {totalPages > 1 && onPageChange && (
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};
