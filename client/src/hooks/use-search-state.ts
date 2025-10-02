
import { useState } from 'react';
import { SearchResults } from '@/utils/search-utils';

export const useSearchState = (initialQuery: string = '') => {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResults>({
    lawyers: [],
    practiceAreas: []
  });

  return {
    searchTerm,
    setSearchTerm,
    isLoading,
    setIsLoading,
    searchResults,
    setSearchResults
  };
};

