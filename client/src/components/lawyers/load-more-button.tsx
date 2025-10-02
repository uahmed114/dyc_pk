
import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface LoadMoreButtonProps {
  onLoadMore: () => void;
  isLoading: boolean;
  hasMore: boolean;
  currentCount: number;
  totalCount: number;
}

export const LoadMoreButton = ({ 
  onLoadMore, 
  isLoading, 
  hasMore, 
  currentCount, 
  totalCount 
}: LoadMoreButtonProps) => {
  if (!hasMore) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-gray-600">
          Showing all {currentCount} of {totalCount} lawyers
        </p>
      </div>
    );
  }

  return (
    <div className="text-center py-6">
      <Button 
        onClick={onLoadMore} 
        disabled={isLoading}
        variant="outline"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Loading more...
          </>
        ) : (
          `Load More (${currentCount} of ${totalCount})`
        )}
      </Button>
    </div>
  );
};
