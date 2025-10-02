// Disabled service until lawyer tables are created
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface SearchFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
  limit?: number;
  offset?: number;
}

export const searchLawyers = async (filters: SearchFilters = {}) => {
  return { data: [], count: 0 };
};

export const getLawyerCount = async (filters: SearchFilters = {}) => {
  return 0;
};