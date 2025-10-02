import { supabase } from "@/integrations/supabase/client";

export interface DirectoryLawyer {
  id: string;
  name: string;
  city: string;
  firm: string;
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
  practiceAreas: string[];
  rating: number;
  experience: number;
  snippet: string;
}

interface LawyerSearchFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
  sortBy?: string;
  limit?: number;
  offset?: number;
}

interface LawyerCountFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
}

export interface LawyersDirectoryService {
  searchLawyers: (filters: LawyerSearchFilters) => Promise<{ lawyers: DirectoryLawyer[]; count: number }>;
  getLawyerCount: (filters: LawyerCountFilters) => Promise<number>;
}

export const lawyersDirectoryService: LawyersDirectoryService = {
  async searchLawyers(filters: LawyerSearchFilters): Promise<{ lawyers: DirectoryLawyer[], count: number }> {
    try {
      console.log('🔍 Directory search with filters:', filters);
      
      const { data, error } = await supabase.rpc('search_lawyers_with_practice_areas', {
        search_term: filters.searchTerm || null,
        location_term: filters.locationTerm || null,
        practice_area_slugs: filters.practiceAreaIds || null,
        sort_by: filters.sortBy || 'rating',
        limit_count: filters.limit || 20,
        offset_count: filters.offset || 0
      });

      if (error) {
        console.error('Error searching lawyers:', error);
        return { lawyers: [], count: 0 };
      }

      console.log(`🔍 Found ${data?.length || 0} lawyers from database`);
      
      const lawyers = data?.map((row: any) => ({
        id: row.name_label || row.name || 'Unknown Lawyer', // Use name_label as ID to match profile lookup
        name: row.name || 'Unknown Lawyer',
        city: row.city || '',
        firm: row.firm || '',
        contactInfo: {
          phone: row.phones || undefined,
          email: undefined, // Not available in lawyers table
          website: row.profile_url || undefined
        },
        practiceAreas: row.practice_areas ? row.practice_areas.split(',').map((area: string) => area.trim()).filter(Boolean) : [],
        rating: row.rating || 4.5,
        experience: row.experience_years || 5,
        snippet: row.snippet || ''
      } as DirectoryLawyer)) || [];

      // For count, we need to do a separate query without limit/offset
      const countResult = await this.getLawyerCount({
        searchTerm: filters.searchTerm,
        locationTerm: filters.locationTerm,
        practiceAreaIds: filters.practiceAreaIds
      });

      return {
        lawyers,
        count: countResult
      };
      
    } catch (error) {
      console.error('Unexpected error in searchLawyers:', error);
      return { lawyers: [], count: 0 };
    }
  },

  async getLawyerCount(filters: LawyerCountFilters): Promise<number> {
    try {
      console.log('📊 Getting lawyer count with filters:', filters);
      
      // Get all matching lawyers (up to reasonable limit for counting)
      const { data, error } = await supabase.rpc('search_lawyers_with_practice_areas', {
        search_term: filters.searchTerm || null,
        location_term: filters.locationTerm || null,
        practice_area_slugs: filters.practiceAreaIds || null,
        sort_by: 'rating',
        limit_count: 10000, // High limit for counting
        offset_count: 0
      });

      if (error) {
        console.error('Error getting lawyer count:', error);
        return 0;
      }

      const count = data?.length || 0;
      console.log(`📊 Total lawyer count: ${count}`);
      
      return count;
      
    } catch (error) {
      console.error('Unexpected error in getLawyerCount:', error);
      return 0;
    }
  }
};