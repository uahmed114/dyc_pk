
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { standardizedPracticeAreasService, type PracticeAreaFilter, type PracticeAreaFilterStats } from '@/services/lawyers/standardizedPracticeAreasService';

export const useStandardizedPracticeAreas = (limit = 20) => {
  return useQuery({
    queryKey: ['standardized-practice-areas', limit],
    queryFn: () => standardizedPracticeAreasService.getPracticeAreaFilters(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
  });
};

export const usePracticeAreaStats = () => {
  return useQuery({
    queryKey: ['practice-area-stats'],
    queryFn: () => standardizedPracticeAreasService.getPracticeAreaFilterStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes (replaces cacheTime)
  });
};

export const useLawyersByPracticeArea = (practiceAreaSlugs: string[], limit = 20) => {
  const [offset, setOffset] = useState(0);
  
  const query = useQuery({
    queryKey: ['lawyers-by-practice-area', practiceAreaSlugs, limit, offset],
    queryFn: () => standardizedPracticeAreasService.searchLawyersByPracticeArea(practiceAreaSlugs, limit, offset),
    enabled: practiceAreaSlugs.length > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const loadMore = () => {
    setOffset(prev => prev + limit);
  };

  const reset = () => {
    setOffset(0);
  };

  return {
    ...query,
    loadMore,
    reset,
    hasMore: (query.data?.length || 0) === limit,
    currentPage: Math.floor(offset / limit) + 1
  };
};

export const useLawyerPracticeAreas = (lawyerId: string) => {
  return useQuery({
    queryKey: ['lawyer-practice-areas', lawyerId],
    queryFn: () => standardizedPracticeAreasService.getLawyerPracticeAreas(lawyerId),
    enabled: !!lawyerId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
