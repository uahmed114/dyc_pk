// Disabled service until lawyer tables are created
import type { EnhancedSearchFilters } from './enhancedSearchTypes';

export const enhancedLawyerSearch = async () => {
  return { data: [], count: 0 };
};

export const getEnhancedSearchCount = async () => {
  return 0;
};

export const searchByEnhancedPracticeArea = async () => {
  return { data: [], count: 0 };
};

export type { EnhancedSearchFilters };