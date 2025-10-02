
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { searchLawyers, getLawyerCount, type SearchFilters } from '@/services/lawyers/optimizedLawyerService';
import { validateSearchTerm, validateLocation, enhancedRateLimit, logSecurityEvent } from '@/utils/security-enhanced';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

// Secure search cache with validation
const secureSearchCache = new Map<string, { 
  data: LawyerProfile[]; 
  count: number; 
  timestamp: number;
  validated: boolean;
}>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useSecureSearch = (initialFilters: SearchFilters = {}) => {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>(initialFilters);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const { toast } = useToast();

  // Create secure cache key with validation flag
  const cacheKey = useMemo(() => {
    const key = JSON.stringify(searchFilters);
    return `secure_${btoa(key).replace(/[^a-zA-Z0-9]/g, '')}`;
  }, [searchFilters]);

  // Enhanced input validation
  const validateSearchInputs = useCallback((filters: SearchFilters): string[] => {
    const errors: string[] = [];
    
    if (filters.searchTerm && !validateSearchTerm(filters.searchTerm)) {
      errors.push('Search term contains invalid characters');
    }
    
    if (filters.locationTerm && !validateLocation(filters.locationTerm)) {
      errors.push('Location contains invalid characters');
    }
    
    if (filters.limit && (filters.limit < 1 || filters.limit > 100)) {
      errors.push('Invalid result limit');
    }
    
    if (filters.offset && filters.offset < 0) {
      errors.push('Invalid pagination offset');
    }
    
    return errors;
  }, []);

  // Get cached result with security validation
  const getCachedResult = useCallback((key: string) => {
    const cached = secureSearchCache.get(key);
    if (cached && cached.validated && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached;
    }
    return null;
  }, []);

  // Rate limiting check
  const checkRateLimit = useCallback((userId: string = 'anonymous') => {
    return enhancedRateLimit.check(`search_${userId}`, 30, 60000); // 30 requests per minute
  }, []);

  // Secure search execution
  const performSecureSearch = useCallback(async (filters: SearchFilters) => {
    // Input validation
    const errors = validateSearchInputs(filters);
    if (errors.length > 0) {
      setValidationErrors(errors);
      logSecurityEvent('invalid_search_input', undefined, { errors, filters });
      return;
    }
    
    setValidationErrors([]);
    
    // Rate limiting
    if (!checkRateLimit()) {
      toast({
        variant: "destructive",
        title: "Too Many Requests",
        description: "Please wait before searching again."
      });
      logSecurityEvent('search_rate_limit_hit');
      return;
    }

    const key = JSON.stringify(filters);
    
    // Check secure cache
    const cachedResult = getCachedResult(cacheKey);
    if (cachedResult) {
      console.log('Using validated cached search result');
      setLawyers(cachedResult.data);
      setTotalCount(cachedResult.count);
      return;
    }

    setIsLoading(true);
    try {
      console.log('Performing secure search with validated filters:', filters);
      
      const [searchResult, count] = await Promise.all([
        searchLawyers(filters),
        getLawyerCount(filters)
      ]);

      // Validate search results
      const validatedResults = searchResult.data.filter(lawyer => 
        lawyer.id && lawyer.name && typeof lawyer.name === 'string'
      );

      // Cache with validation flag
      secureSearchCache.set(cacheKey, {
        data: validatedResults,
        count,
        timestamp: Date.now(),
        validated: true
      });

      setLawyers(validatedResults);
      setTotalCount(count);
      
      logSecurityEvent('search_completed', undefined, {
        resultCount: validatedResults.length,
        totalCount: count,
        hasFilters: Object.keys(filters).length > 0
      });
      
    } catch (error) {
      console.error('Secure search error:', error);
      logSecurityEvent('search_error', undefined, { error: error instanceof Error ? error.message : 'Unknown error' });
      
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
  }, [validateSearchInputs, checkRateLimit, getCachedResult, cacheKey, toast]);

  // Debounced search execution
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      performSecureSearch(searchFilters);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchFilters, performSecureSearch]);

  // Update search filters with validation
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...searchFilters, ...newFilters };
    const errors = validateSearchInputs(updatedFilters);
    
    if (errors.length === 0) {
      setSearchFilters(updatedFilters);
    } else {
      setValidationErrors(errors);
    }
  }, [searchFilters, validateSearchInputs]);

  // Load more with security checks
  const loadMore = useCallback(async () => {
    if (isLoading || lawyers.length >= totalCount) return;
    
    if (!checkRateLimit()) {
      toast({
        variant: "destructive",
        title: "Too Many Requests",
        description: "Please wait before loading more results."
      });
      return;
    }

    const newFilters = {
      ...searchFilters,
      offset: lawyers.length,
      limit: 20
    };

    try {
      setIsLoading(true);
      const result = await searchLawyers(newFilters);
      const validatedResults = result.data.filter(lawyer => 
        lawyer.id && lawyer.name && typeof lawyer.name === 'string'
      );
      
      setLawyers(prev => [...prev, ...validatedResults]);
      
      logSecurityEvent('load_more_completed', undefined, {
        newResultCount: validatedResults.length,
        totalLoaded: lawyers.length + validatedResults.length
      });
      
    } catch (error) {
      console.error('Load more error:', error);
      logSecurityEvent('load_more_error', undefined, { error: error instanceof Error ? error.message : 'Unknown error' });
      
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load more results."
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, lawyers.length, totalCount, searchFilters, checkRateLimit, toast]);

  // Clear cache with security logging
  const clearCache = useCallback(() => {
    secureSearchCache.clear();
    logSecurityEvent('search_cache_cleared');
  }, []);

  return {
    lawyers,
    isLoading,
    totalCount,
    searchFilters,
    validationErrors,
    updateFilters,
    loadMore,
    clearCache,
    refreshSearch: () => performSecureSearch(searchFilters),
    hasMore: lawyers.length < totalCount
  };
};
