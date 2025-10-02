import { supabase } from '@/integrations/supabase/client';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface EnhancedSearchFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
  minExperience?: number;
  maxExperience?: number;
  sortBy?: 'rating' | 'experience' | 'reviews';
  limit?: number;
  offset?: number;
}

export const enhancedLawyerSearch = async (filters: EnhancedSearchFilters = {}) => {
  try {
    const { data, error } = await supabase.rpc('get_lawyers_with_practice_areas', {
      search_term: filters.searchTerm || null,
      location_term: filters.locationTerm || null,
      practice_area_ids: filters.practiceAreaIds || null,
      min_experience: filters.minExperience || 0,
      max_experience: filters.maxExperience || 50,
      sort_by: filters.sortBy || 'rating',
      limit_count: filters.limit || 20,
      offset_count: filters.offset || 0
    });

    if (error) throw error;

    const lawyers: LawyerProfile[] = data?.map((lawyer: any) => ({
      id: lawyer.id,
      name: `${lawyer.first_name} ${lawyer.last_name}`,
      avatarUrl: lawyer.profile_image_url,
      practiceAreas: lawyer.practice_areas?.map((pa: any) => pa.name) || [],
      location: `${lawyer.office_city}, ${lawyer.office_state}`,
      experience: lawyer.years_experience,
      rating: parseFloat(lawyer.rating) || 4.5,
      reviewCount: lawyer.review_count || 0,
      phoneNumber: lawyer.phone,
      businessName: lawyer.firm_name,
      verified: true,
      featured: false
    })) || [];

    return { data: lawyers, count: lawyers.length };
  } catch (error) {
    console.error('Error in enhanced lawyer search:', error);
    return { data: [], count: 0 };
  }
};

export const getEnhancedSearchCount = async (filters: EnhancedSearchFilters = {}) => {
  try {
    const { data } = await enhancedLawyerSearch({ ...filters, limit: 1000 });
    return data.length;
  } catch (error) {
    console.error('Error getting search count:', error);
    return 0;
  }
};

export const searchByEnhancedPracticeArea = async (practiceAreaIds: string[], limit = 20) => {
  return enhancedLawyerSearch({ practiceAreaIds, limit });
};

export const enhancedV2SearchService = {
  searchLawyers: enhancedLawyerSearch,
  getSearchCount: getEnhancedSearchCount,
  getAllPracticeAreas: async () => {
    try {
      const { data, error } = await supabase
        .from('practice_areas')
        .select('name')
        .order('name');
      
      if (error) throw error;
      return data?.map(area => area.name) || [];
    } catch (error) {
      console.error('Error getting practice areas:', error);
      return [];
    }
  },
  checkDataStatus: async () => {
    try {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('user_type', 'lawyer');
      
      return { hasData: (count || 0) > 0, needsCleaning: false };
    } catch (error) {
      return { hasData: false, needsCleaning: false };
    }
  }
};

// EnhancedSearchFilters already exported above