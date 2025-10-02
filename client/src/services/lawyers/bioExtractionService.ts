
import { supabase } from '@/integrations/supabase/client';

export interface BioExtractionData {
  lawyer_v2_id: string;
  source_type: string;
  source_url: string;
  practice_areas?: string[];
  gender?: string;
  years_experience?: number;
  education?: string[];
  specializations?: string[];
  firm_info?: any;
  bio_text?: string;
  confidence_score?: number;
  extraction_metadata?: any;
  is_verified?: boolean;
}

export interface BioExtractionRequest {
  lawyer_v2_id: string;
  source_url: string;
  source_type: string;
}

// Extract bio data for a single lawyer
export const extractLawyerBioData = async (request: BioExtractionRequest) => {
  try {
    console.log('📡 extractLawyerBioData called with:', request);
    
    const response = await supabase.functions.invoke('extract-lawyer-bio-data', {
      body: JSON.stringify(request)
    });

    console.log('📡 Edge function response:', response);

    if (response.error) {
      console.error('❌ Bio extraction error:', response.error);
      throw new Error(response.error.message || 'Failed to extract bio data');
    }

    console.log('✅ Bio extraction successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('💥 Error in extractLawyerBioData:', error);
    throw error;
  }
};
