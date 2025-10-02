
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { searchLawyers, getLawyerCount, type SearchFilters } from '@/services/lawyers/optimizedLawyerService';
import { checkV2TableAccess } from '@/services/lawyers/migrationService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

// Simple in-memory cache
const searchCache = new Map<string, { data: LawyerProfile[]; count: number; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useOptimizedSearch = (initialFilters: SearchFilters = {}) => {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>(initialFilters);
  const [usingV2Table, setUsingV2Table] = useState(false);
  const { toast } = useToast();

  // Create cache key from filters
  const cacheKey = useMemo(() => {
    return JSON.stringify(searchFilters);
  }, [searchFilters]);

  // Check cache for existing results
  const getCachedResult = useCallback((key: string) => {
    const cached = searchCache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached;
    }
    return null;
  }, []);

  // Check v2 table access on initialization
  useEffect(() => {
    const checkV2Access = async () => {
      try {
        const v2Access = await checkV2TableAccess();
        setUsingV2Table(v2Access);
        console.log('V2 table accessible:', v2Access);
      } catch (error) {
        console.error('Error checking V2 table access:', error);
        setUsingV2Table(false);
      }
    };

    checkV2Access();
  }, []);

  // Debounced search function
  const performSearch = useCallback(async (filters: SearchFilters) => {
    const key = JSON.stringify(filters);
    
    // Check cache first
    const cachedResult = getCachedResult(key);
    if (cachedResult) {
      console.log('Using cached search result');
      setLawyers(cachedResult.data);
      setTotalCount(cachedResult.count);
      return;
    }

    setIsLoading(true);
    try {
      console.log('Performing optimized search with filters:', filters);
      console.log('Using V2 table:', usingV2Table);
      
      const [searchResult, count] = await Promise.all([
        searchLawyers(filters),
        getLawyerCount(filters)
      ]);

      // Cache the result
      searchCache.set(key, {
        data: searchResult.data,
        count,
        timestamp: Date.now()
      });

      setLawyers(searchResult.data);
      setTotalCount(count);
      
      console.log(`Found ${searchResult.data.length} lawyers out of ${count} total`);
      
    } catch (error) {
      console.error('Search error:', error);
      toast({
        variant: "destructive",
        title: "Search Error",
        description: "Failed to search lawyers. Please try again."
      });
      setLawyers([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [getCachedResult, toast, usingV2Table]);

  // Debounce search execution
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      performSearch(searchFilters);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchFilters, performSearch]);

  // Update search filters
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setSearchFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Load more results (pagination)
  const loadMore = useCallback(async () => {
    if (isLoading || lawyers.length >= totalCount) return;

    const newFilters = {
      ...searchFilters,
      offset: lawyers.length,
      limit: 20
    };

    try {
      setIsLoading(true);
      const result = await searchLawyers(newFilters);
      setLawyers(prev => [...prev, ...result.data]);
    } catch (error) {
      console.error('Load more error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load more results."
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, lawyers.length, totalCount, searchFilters, toast]);

  // Clear cache (useful for forced refresh)
  const clearCache = useCallback(() => {
    searchCache.clear();
  }, []);

  // Force refresh
  const refreshSearch = useCallback(async () => {
    clearCache();
    performSearch(searchFilters);
  }, [clearCache, performSearch, searchFilters]);

  return {
    lawyers,
    isLoading,
    totalCount,
    searchFilters,
    usingV2Table,
    updateFilters,
    loadMore,
    clearCache,
    refreshSearch,
    hasMore: lawyers.length < totalCount
  };
};
