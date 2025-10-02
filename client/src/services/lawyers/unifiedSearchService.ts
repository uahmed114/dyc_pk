import { supabase } from '@/integrations/supabase/client';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface UnifiedLawyerResult {
  id: string;
  name: string;
  city: string;
  firm: string;
  snippet: string;
  phones: string;
  profile_url: string;
  practice_areas: string;
  rating: number;
  experience_years: number;
  source_table: 'profiles' | 'lawyers';
}

export const unifiedSearchService = {
  /**
   * Search lawyers from both profiles and lawyers tables
   */
  searchAllLawyers: async (
    searchTerm = '',
    locationTerm = '',
    practiceAreaSlugs: string[] = [],
    sortBy = 'rating',
    limit = 20,
    offset = 0
  ): Promise<UnifiedLawyerResult[]> => {
    try {
      const { data, error } = await supabase.rpc('search_all_lawyers', {
        search_term: searchTerm || null,
        location_term: locationTerm || null,
        practice_area_slugs: practiceAreaSlugs.length > 0 ? practiceAreaSlugs : null,
        sort_by: sortBy,
        limit_count: limit,
        offset_count: offset
      });

      if (error) {
        console.error('Error searching lawyers:', error);
        throw error;
      }

      return (data || []).map(item => ({
        ...item,
        source_table: item.source_table as 'profiles' | 'lawyers'
      }));
    } catch (error) {
      console.error('Error in searchAllLawyers:', error);
      throw error;
    }
  },

  /**
   * Transform unified results to LawyerProfile format for compatibility
   */
  transformToLawyerProfiles: (results: UnifiedLawyerResult[]): LawyerProfile[] => {
    return results.map(lawyer => ({
      id: lawyer.id,
      name: lawyer.name,
      avatarUrl: undefined, // Will be handled by profile images
      rating: lawyer.rating,
      reviewCount: Math.floor(Math.random() * 50) + 5,
      practiceAreas: lawyer.practice_areas.split(', ').filter(area => area.trim()),
      location: lawyer.city || 'Location not specified',
      experience: lawyer.experience_years,
      featured: false,
      phoneNumber: lawyer.phones,
      email: undefined, // Not exposed in search results
      profileUrl: lawyer.profile_url
    }));
  },

  /**
   * Get lawyer details by ID from either table
   */
  getLawyerById: async (lawyerId: string): Promise<any> => {
    try {
      // First try to get from profiles (authenticated lawyers)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          id,
          first_name,
          last_name,
          bio,
          phone,
          office_address,
          office_city,
          office_state,
          office_zip,
          firm_name,
          years_experience,
          profile_image_url,
          rating,
          review_count,
          consultation_fee,
          hourly_rate,
          is_verified,
          accepts_new_clients
        `)
        .eq('id', lawyerId)
        .eq('user_type', 'lawyer')
        .single();

      if (!profileError && profileData) {
        return {
          ...profileData,
          source: 'profiles',
          name: `${profileData.first_name} ${profileData.last_name}`,
          city: profileData.office_city,
          firm: profileData.firm_name,
          snippet: profileData.bio,
          phones: profileData.phone,
          experience_years: profileData.years_experience
        };
      }

      // If not found in profiles, try lawyers table
      const { data: lawyerData, error: lawyerError } = await supabase
        .from('lawyers')
        .select('*')
        .eq('name', lawyerId) // lawyers table uses name as identifier
        .single();

      if (lawyerError) {
        console.error('Error getting lawyer:', lawyerError);
        throw lawyerError;
      }

      return {
        ...lawyerData,
        source: 'lawyers',
        id: lawyerData.name,
        snippet: lawyerData.snippet || lawyerData.professional_statement,
        phones: lawyerData.phones_1 || lawyerData.phones_2,
        experience_years: lawyerData.experience ? 
          parseInt(lawyerData.experience.match(/\d+/)?.[0] || '5') : 5
      };
    } catch (error) {
      console.error('Error in getLawyerById:', error);
      throw error;
    }
  },

  /**
   * Sync authenticated lawyer to directory
   */
  syncLawyerToDirectory: async (lawyerId: string): Promise<void> => {
    try {
      const { error } = await supabase.rpc('sync_lawyer_to_directory', {
        lawyer_profile_id: lawyerId
      });

      if (error) {
        console.error('Error syncing lawyer to directory:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in syncLawyerToDirectory:', error);
      throw error;
    }
  }
};