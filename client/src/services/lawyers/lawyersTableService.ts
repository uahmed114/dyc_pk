
import { supabase } from '@/integrations/supabase/client';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface RawLawyerData {
  name: string;
  name_label: string;
  firm: string;
  city: string;
  state: string;
  specialization: string;
  experience: string;
  education: string;
  languages: string;
  bar_council: string;
  practice_courts: string;
  snippet: string;
  profile_url: string;
  phones_1: string;
  phones_2: string;
  phones_3: string;
  phones_4: string;
  phones_5: string;
  phones_6: string;
  phones_7: string;
  phones_8: string;
  practice_areas_1: string;
  practice_areas_2: string;
  practice_areas_3: string;
  practice_areas_4: string;
  practice_areas_5: string;
  practice_areas_6: string;
  practice_areas_7: string;
  practice_areas_8: string;
  practice_areas_9: string;
  practice_areas_10: string;
  practice_areas_11: string;
}

// Test connection using raw SQL
const testDatabaseConnection = async () => {
  try {
    console.log('🧪 Testing lawyers table connection...');
    // Direct raw query approach
    const result = await supabase.from('lawyers' as any).select('*').limit(1);
    if (result.error) {
      console.error('❌ Raw query failed:', result.error);
      return false;
    }
    console.log('✅ Raw query successful, sample record:', result.data?.[0]);
    return true;
  } catch (error) {
    console.error('💥 Database connection test error:', error);
    return false;
  }
};

export const searchLawyersTable = async (filters: {
  searchTerm?: string;
  locationTerm?: string;
  limit?: number;
  offset?: number;
} = {}) => {
  try {
    console.log('🔍 searchLawyersTable called with filters:', filters);
    
    // Test connection first
    await testDatabaseConnection();
    
    let query = supabase
      .from('lawyers' as any)
      .select('*', { count: 'exact' });

    // Add search filters
    if (filters.searchTerm) {
      console.log('Adding search term filter:', filters.searchTerm);
      query = query.or(`name.ilike.%${filters.searchTerm}%,firm.ilike.%${filters.searchTerm}%,specialization.ilike.%${filters.searchTerm}%`);
    }

    if (filters.locationTerm) {
      console.log('Adding location term filter:', filters.locationTerm);
      query = query.or(`city.ilike.%${filters.locationTerm}%,state.ilike.%${filters.locationTerm}%`);
    }

    // Add pagination
    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    if (filters.offset) {
      query = query.range(filters.offset, (filters.offset || 0) + (filters.limit || 20) - 1);
    }

    console.log('📡 Executing Supabase query...');
    const { data, error, count } = await query;
    
    console.log('📊 Query results:', { 
      dataLength: data?.length || 0, 
      count, 
      error: error?.message,
      firstRecord: data?.[0] 
    });

    if (error) {
      console.error('❌ Supabase query error:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      console.log('⚠️ No data returned from lawyers table');
      return { data: [], count: 0 };
    }

    console.log('🔄 Transforming lawyer data...');
    const transformedLawyers = transformLawyersTableData(data as unknown as RawLawyerData[]);
    console.log('✅ Transformed lawyers:', transformedLawyers.length);
    
    return { 
      data: transformedLawyers, 
      count: count || data.length 
    };
  } catch (error) {
    console.error('💥 Error in searchLawyersTable:', error);
    return { data: [], count: 0 };
  }
};

export const getLawyerById = async (lawyerId: string) => {
  try {
    console.log('🔍 Getting lawyer by ID:', lawyerId);
    
    const { data, error } = await supabase
      .from('lawyers' as any)
      .select('*')
      .eq('name_label', lawyerId)
      .single();

    if (error) {
      console.error('❌ Error fetching lawyer by ID:', error);
      throw error;
    }

    if (!data) {
      console.log('⚠️ No lawyer found with ID:', lawyerId);
      return null;
    }

    console.log('✅ Lawyer found:', (data as any)?.name);
    return transformSingleLawyer(data as unknown as RawLawyerData);
  } catch (error) {
    console.error('💥 Error in getLawyerById:', error);
    return null;
  }
};

export const getLawyersTableCount = async (filters: {
  searchTerm?: string;
  locationTerm?: string;
} = {}) => {
  try {
    let query = supabase
      .from('lawyers' as any)
      .select('*', { count: 'exact', head: true });

    if (filters.searchTerm) {
      query = query.or(`name.ilike.%${filters.searchTerm}%,firm.ilike.%${filters.searchTerm}%,specialization.ilike.%${filters.searchTerm}%`);
    }

    if (filters.locationTerm) {
      query = query.or(`city.ilike.%${filters.locationTerm}%,state.ilike.%${filters.locationTerm}%`);
    }

    const { count, error } = await query;

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting lawyers count:', error);
    return 0;
  }
};

const transformLawyersTableData = (lawyersData: RawLawyerData[]): LawyerProfile[] => {
  console.log('🔄 Starting transformation of', lawyersData.length, 'lawyers');
  return lawyersData.map(transformSingleLawyer);
};

export const transformSingleLawyer = (lawyer: RawLawyerData): LawyerProfile => {
  try {
    console.log('🔄 Transforming lawyer:', lawyer?.name || 'Unknown');

    // Safely extract practice areas
    const practiceAreas = [
      lawyer?.practice_areas_1,
      lawyer?.practice_areas_2,
      lawyer?.practice_areas_3,
      lawyer?.practice_areas_4,
      lawyer?.practice_areas_5,
      lawyer?.practice_areas_6,
      lawyer?.practice_areas_7,
      lawyer?.practice_areas_8,
      lawyer?.practice_areas_9,
      lawyer?.practice_areas_10,
      lawyer?.practice_areas_11,
    ].filter(area => area && area.trim() && area !== '');

    // Safely extract phone numbers
    const phones = [
      lawyer?.phones_1,
      lawyer?.phones_2,
      lawyer?.phones_3,
      lawyer?.phones_4,
      lawyer?.phones_5,
      lawyer?.phones_6,
      lawyer?.phones_7,
      lawyer?.phones_8,
    ].filter(phone => phone && phone.trim() && phone !== '');

    // Safely parse experience
    const experienceMatch = lawyer?.experience?.match(/(\d+)/);
    const yearsExperience = experienceMatch ? parseInt(experienceMatch[1]) : 0;

    // Safely build location
    const locationParts = [lawyer?.city, lawyer?.state].filter(part => part && part.trim());
    const location = locationParts.length > 0 ? locationParts.join(', ') : 'Location not specified';

    const transformed: LawyerProfile = {
      id: lawyer?.name_label || lawyer?.name || `lawyer-${Date.now()}`,
      name: lawyer?.name || lawyer?.name_label || 'Unknown Lawyer',
      avatarUrl: undefined,
      rating: 4.5, // Default rating - will be calculated from actual reviews later
      reviewCount: 0, // Default review count - will be calculated from actual reviews later
      practiceAreas: practiceAreas.length > 0 ? practiceAreas : ['General Practice'],
      location: location,
      experience: yearsExperience,
      featured: false,
      phoneNumber: phones[0] || undefined,
      email: undefined, // Not available in the lawyers table
      businessName: lawyer?.firm || undefined
    };

    console.log('✅ Transformed lawyer successfully:', transformed.name);
    return transformed;
  } catch (error) {
    console.error('💥 Error transforming lawyer:', error, lawyer);
    // Return a safe fallback
    return {
      id: `error-${Date.now()}`,
      name: 'Error Loading Lawyer',
      avatarUrl: undefined,
      rating: 0,
      reviewCount: 0,
      practiceAreas: ['General Practice'],
      location: 'Unknown',
      experience: 0,
      featured: false,
      phoneNumber: undefined,
      email: undefined,
      businessName: undefined
    };
  }
};
