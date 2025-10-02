import { useState, useEffect, useCallback } from 'react';
import { searchLawyersTable, getLawyersTableCount } from '@/services/lawyers/lawyersTableService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface EnhancedPracticeArea {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  count?: number;
  source: 'database_clean';
}

export const useEnhancedLawyers = () => {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [practiceAreas, setPracticeAreas] = useState<EnhancedPracticeArea[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [sortOption, setSortOption] = useState<'rating' | 'experience' | 'reviews'>('rating');
  
  const handleSortChange = (value: string) => {
    setSortOption(value as 'rating' | 'experience' | 'reviews');
  };
  const [experienceRange, setExperienceRange] = useState<[number, number]>([0, 50]);
  const [selectedGender, setSelectedGender] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [locationTerm, setLocationTerm] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const performSearch = useCallback(async (resetOffset = true) => {
    console.log('🔍 Starting search with terms:', { searchTerm, locationTerm, resetOffset });
    setIsLoading(true);
    setError(null);
    
    try {
      const currentOffset = resetOffset ? 0 : offset;
      
      console.log('📡 Calling searchLawyersTable with params:', {
        searchTerm: searchTerm || undefined,
        locationTerm: locationTerm || undefined,
        limit: 20,
        offset: currentOffset
      });

      const { data: searchResults, count } = await searchLawyersTable({
        searchTerm: searchTerm || undefined,
        locationTerm: locationTerm || undefined,
        limit: 20,
        offset: currentOffset
      });

      console.log('📋 Search results received:', { 
        resultsCount: searchResults?.length || 0, 
        totalCount: count,
        firstResult: searchResults?.[0]?.name 
      });

      if (!searchResults) {
        console.log('⚠️ No search results returned');
        setLawyers([]);
        setTotalCount(0);
        setHasMore(false);
        return;
      }

      if (resetOffset) {
        setLawyers(searchResults);
        setOffset(20);
      } else {
        setLawyers(prev => [...prev, ...searchResults]);
        setOffset(prev => prev + 20);
      }

      setHasMore(searchResults.length === 20);
      setTotalCount(count || 0);
      
      console.log('✅ Search completed successfully:', {
        lawyersCount: searchResults.length,
        totalCount: count
      });
      
    } catch (error) {
      console.error('❌ Error performing search:', error);
      setError(error instanceof Error ? error.message : 'Failed to search lawyers');
      setLawyers([]);
      setTotalCount(0);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, locationTerm, offset]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      console.log('📄 Loading more results...');
      performSearch(false);
    }
  }, [isLoading, hasMore, performSearch]);

  const handleAreaToggle = (areaId: string) => {
    setSelectedAreas(prev => {
      const newAreas = prev.includes(areaId)
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId];
      return newAreas;
    });
  };

  const handleStateToggle = (stateId: string) => {
    setSelectedStates(prev => {
      const newStates = prev.includes(stateId)
        ? prev.filter(id => id !== stateId)
        : [...prev, stateId];
      return newStates;
    });
  };

  const handleClearFilters = () => {
    setSelectedAreas([]);
    setSelectedStates([]);
    setExperienceRange([0, 50]);
    setSelectedGender('');
    setSearchTerm('');
    setLocationTerm('');
    setSortOption('rating');
  };

  const handleExperienceChange = (range: [number, number]) => {
    setExperienceRange(range);
  };

  const handleGenderChange = (gender: string) => {
    setSelectedGender(gender);
  };

  // Initial search on mount
  useEffect(() => {
    console.log('🚀 Component mounted, performing initial search');
    performSearch(true);
  }, []);

  // Search when search terms change (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm || locationTerm) {
        console.log('🔄 Search terms changed, performing new search');
        performSearch(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, locationTerm]);

  return {
    lawyers,
    practiceAreas,
    selectedAreas,
    states,
    selectedStates,
    isLoading,
    hasMore,
    sortOption,
    setSortOption: handleSortChange,
    experienceRange,
    setExperienceRange,
    selectedGender,
    setSelectedGender,
    handleAreaToggle,
    handleStateToggle,
    handleClearFilters,
    performSearch: () => performSearch(true),
    loadMore,
    searchTerm,
    setSearchTerm,
    locationTerm,
    setLocationTerm,
    handleExperienceChange,
    handleGenderChange,
    totalCount,
    error
  };
};
