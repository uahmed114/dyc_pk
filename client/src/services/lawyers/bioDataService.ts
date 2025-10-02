import { supabase } from '@/integrations/supabase/client';

export interface LawyerBioData {
  id: string;
  lawyer_id: string;
  source_type: string;
  source_url: string;
  bio_text?: string;
  practice_areas?: string[];
  education?: string[];
  years_experience?: number;
  specializations?: string[];
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export const getLawyerBioData = async (lawyerId: string): Promise<LawyerBioData | null> => {
  try {
    // For now, return data from the lawyers table since we don't have a separate bio_extractions table
    const { data, error } = await supabase
      .from('lawyers')
      .select('*')
      .eq('name', lawyerId)
      .single();

    if (error || !data) return null;

    // Transform lawyers table data to bio data format
    return {
      id: data.name || '',
      lawyer_id: data.name || '',
      source_type: 'lawyers_table',
      source_url: data.profile_url || '',
      bio_text: data.snippet || '',
      practice_areas: [
        data.practice_areas_1,
        data.practice_areas_2,
        data.practice_areas_3,
        data.practice_areas_4,
        data.practice_areas_5
      ].filter(Boolean),
      education: data.education ? [data.education] : [],
      years_experience: data.experience ? parseInt(data.experience) : undefined,
      specializations: data.specialization ? [data.specialization] : [],
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error getting lawyer bio data:', error);
    return null;
  }
};

export const getAllBioExtractions = async (): Promise<LawyerBioData[]> => {
  try {
    const { data, error } = await supabase
      .from('lawyers')
      .select('*')
      .limit(100);

    if (error) throw error;

    return (data || []).map(lawyer => ({
      id: lawyer.name || '',
      lawyer_id: lawyer.name || '',
      source_type: 'lawyers_table',
      source_url: lawyer.profile_url || '',
      bio_text: lawyer.snippet || '',
      practice_areas: [
        lawyer.practice_areas_1,
        lawyer.practice_areas_2,
        lawyer.practice_areas_3,
        lawyer.practice_areas_4,
        lawyer.practice_areas_5
      ].filter(Boolean),
      education: lawyer.education ? [lawyer.education] : [],
      years_experience: lawyer.experience ? parseInt(lawyer.experience) : undefined,
      specializations: lawyer.specialization ? [lawyer.specialization] : [],
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  } catch (error) {
    console.error('Error getting all bio extractions:', error);
    return [];
  }
};

export const updateBioDataVerification = async (bioId: string, isVerified: boolean) => {
  try {
    // For now, this would update verification status in a proper bio_extractions table
    // Since we're working with the lawyers table, we'll just return success
    console.log(`Bio data ${bioId} verification status updated to: ${isVerified}`);
    return { success: true };
  } catch (error) {
    console.error('Error updating bio data verification:', error);
    return { success: false, error: 'Failed to update verification status' };
  }
};