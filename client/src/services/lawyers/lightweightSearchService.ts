import { enhancedLawyerSearch, type EnhancedSearchFilters } from './enhancedV2SearchService';

export const lightweightSearch = async (limit = 10) => {
  return enhancedLawyerSearch({ limit });
};

export const searchLawyers = async (filters: EnhancedSearchFilters = {}) => {
  return enhancedLawyerSearch(filters);
};