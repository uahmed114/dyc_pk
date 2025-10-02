import { useState, useEffect } from 'react';
import { useOptimizedSearch } from './use-optimized-search';
import { practiceAreasService, type PracticeArea } from '@/services/practiceAreas/practiceAreasService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export const useLawyers = (initialIssue: string = '', initialLocation: string = '') => {
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState('rating');
  
  // Use the optimized search hook
  const {
    lawyers,
    isLoading,
    searchFilters,
    updateFilters,
    loadMore,
    hasMore
  } = useOptimizedSearch({
    searchTerm: initialIssue,
    locationTerm: initialLocation,
    limit: 20
  });

  // Load practice areas on mount
  useEffect(() => {
    const loadPracticeAreas = async () => {
      try {
        const areas = await practiceAreasService.fetchPracticeAreas();
        setPracticeAreas(areas);
      } catch (error) {
        console.error('Error loading practice areas:', error);
      }
    };
    loadPracticeAreas();
  }, []);

  // Update search term
  const setSearchTerm = (term: string) => {
    updateFilters({ searchTerm: term, offset: 0 });
  };

  // Update location term
  const setLocationTerm = (term: string) => {
    updateFilters({ locationTerm: term, offset: 0 });
  };

  // Handle practice area filter toggle
  const handleAreaToggle = (areaId: string) => {
    setSelectedAreas(prev => {
      const newSelected = prev.includes(areaId) 
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId];
      
      // Update search filters with new practice areas
      updateFilters({ 
        practiceAreaIds: newSelected,
        offset: 0 // Reset pagination when filters change
      });
      
      return newSelected;
    });
  };

  // Sort lawyers based on selected option
  const sortedLawyers = [...lawyers].sort((a, b) => {
    switch (sortOption) {
      case 'experience':
        return b.experience - a.experience;
      case 'reviews':
        return b.reviewCount - a.reviewCount;
      case 'rating':
      default:
        return b.rating - a.rating;
    }
  });

  return {
    lawyers: sortedLawyers,
    practiceAreas,
    isLoading,
    searchTerm: searchFilters.searchTerm || '',
    setSearchTerm,
    locationTerm: searchFilters.locationTerm || '',
    setLocationTerm,
    selectedAreas,
    handleAreaToggle,
    sortOption,
    setSortOption,
    loadMore,
    hasMore
  };
};
