
import React from 'react';
import { useSearchState } from './use-search-state';
import { useSearchOperations } from './use-search-operations';

export const useSearch = (initialQuery: string = '') => {
  const {
    searchTerm,
    setSearchTerm,
    isLoading,
    setIsLoading,
    searchResults,
    setSearchResults
  } = useSearchState(initialQuery);

  const { performSearch, fetchAllLawyers } = useSearchOperations(
    setIsLoading,
    setSearchResults
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchTerm);
  };

  React.useEffect(() => {
    if (searchTerm) {
      performSearch(searchTerm);
    } else {
      fetchAllLawyers();
    }
  }, []); // Only run on mount

  return {
    searchTerm,
    setSearchTerm,
    isLoading,
    searchResults,
    handleSearch,
    performSearch
  };
};

