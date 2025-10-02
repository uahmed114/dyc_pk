import { useState, useEffect, useCallback } from 'react';
import { unifiedSearchService } from '@/services/lawyers/unifiedSearchService';
import { standardizedPracticeAreasService, type PracticeAreaFilter } from '@/services/lawyers/standardizedPracticeAreasService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

interface SearchFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
  sortBy?: string;
  limit?: number;
  offset?: number;
  page?: number;
}

export const useDirectorySearch = (initialSearchTerm?: string, initialLocationTerm?: string) => {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [practiceAreas, setPracticeAreas] = useState<PracticeAreaFilter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    searchTerm: initialSearchTerm,
    locationTerm: initialLocationTerm,
    limit: 20,
    offset: 0,
    page: 1,
    sortBy: 'rating'
  });

  // Load practice areas on mount
  useEffect(() => {
    const loadPracticeAreas = async () => {
      try {
        console.log('🏠 [DEBUG] Loading practice areas...');
        const areas = await standardizedPracticeAreasService.getPracticeAreaFilters();
        console.log('🏠 [DEBUG] Loaded practice areas:', areas.length, areas);
        setPracticeAreas(areas);
      } catch (error) {
        console.error('Error loading practice areas:', error);
      }
    };
    loadPracticeAreas();
  }, []);

  // Convert practice area IDs to slugs for the search
  const convertIdsToSlugs = useCallback((practiceAreaIds?: string[]): string[] => {
    if (!practiceAreaIds?.length) return [];
    
    return practiceAreaIds
      .map(id => {
        const area = practiceAreas.find(pa => pa.id === id);
        return area?.slug;
      })
      .filter(Boolean) as string[];
  }, [practiceAreas]);

  // Perform the search using unified search (profiles + lawyers tables)
  const performSearch = useCallback(async (filters: SearchFilters) => {
    setIsLoading(true);
    try {
      const practiceAreaSlugs = convertIdsToSlugs(filters.practiceAreaIds);
      
      console.log('🔍 Unified search with filters:', {
        ...filters,
        practiceAreaSlugs
      });

      const results = await unifiedSearchService.searchAllLawyers(
        filters.searchTerm,
        filters.locationTerm,
        practiceAreaSlugs,
        filters.sortBy,
        filters.limit,
        filters.offset
      );

      // Transform unified results to LawyerProfile format
      const transformedLawyers = unifiedSearchService.transformToLawyerProfiles(results);
      
      // Always replace lawyers for page-based pagination
      setLawyers(transformedLawyers);
      
      // Note: We don't have exact count from unified search, so we estimate
      setTotalCount(results.length >= (filters.limit || 20) ? results.length + 20 : results.length);
      console.log(`✅ Unified search completed: ${transformedLawyers.length} lawyers found (${results.filter(r => r.source_table === 'profiles').length} from profiles, ${results.filter(r => r.source_table === 'lawyers').length} from directory)`);
    } catch (error) {
      console.error('❌ Unified search error:', error);
      setLawyers([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [convertIdsToSlugs]);

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      performSearch(searchFilters);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchFilters, performSearch]);

  // Update filters
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setSearchFilters(prev => ({
      ...prev,
      ...newFilters,
      // Reset to page 1 when changing search criteria
      page: newFilters.searchTerm !== undefined || 
            newFilters.locationTerm !== undefined || 
            newFilters.practiceAreaIds !== undefined ||
            newFilters.sortBy !== undefined ? 1 : prev.page || 1,
      // Calculate offset based on page
      offset: newFilters.page !== undefined ? 
        (newFilters.page - 1) * (prev.limit || 20) : 
        (newFilters.searchTerm !== undefined || 
         newFilters.locationTerm !== undefined || 
         newFilters.practiceAreaIds !== undefined ||
         newFilters.sortBy !== undefined ? 0 : prev.offset)
    }));
  }, []);

  // Page change handler
  const changePage = useCallback((page: number) => {
    setSearchFilters(prev => ({
      ...prev,
      page,
      offset: (page - 1) * (prev.limit || 20)
    }));
  }, []);

  // Load more results for pagination (legacy support)
  const loadMore = useCallback(() => {
    if (!isLoading && lawyers.length < totalCount) {
      const nextPage = (searchFilters.page || 1) + 1;
      changePage(nextPage);
    }
  }, [isLoading, lawyers.length, totalCount, searchFilters.page, changePage]);

  const hasMore = lawyers.length < totalCount;
  const currentPage = searchFilters.page || 1;
  const totalPages = Math.ceil(totalCount / (searchFilters.limit || 20));

  return {
    lawyers,
    practiceAreas,
    isLoading,
    totalCount,
    searchFilters,
    updateFilters,
    loadMore,
    hasMore,
    currentPage,
    totalPages,
    changePage,
    refreshSearch: () => performSearch(searchFilters)
  };
};