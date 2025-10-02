
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type { ExtractedBioData } from './types.ts';

export async function storeBioData(
  supabaseClient: any,
  lawyer_v2_id: string,
  source_type: string,
  source_url: string,
  extractedData: ExtractedBioData
) {
  // Store the extracted bio data
  const insertData = {
    lawyer_v2_id,
    source_type,
    source_url,
    practice_areas: extractedData.practice_areas || [],
    gender: extractedData.gender || null,
    years_experience: extractedData.years_experience || null,
    education: extractedData.education || [],
    specializations: extractedData.specializations || [],
    firm_info: extractedData.firm_info || {},
    bio_text: extractedData.bio_text || null,
    work_history: extractedData.work_history || [],
    awards: extractedData.awards || [],
    certifications: extractedData.certifications || [],
    publications: extractedData.publications || [],
    bar_admissions: extractedData.bar_admissions || [],
    professional_associations: extractedData.professional_associations || [],
    external_reviews: extractedData.external_reviews || [],
    notable_cases: extractedData.notable_cases || [],
    languages_spoken: extractedData.languages_spoken || [],
    honors: extractedData.honors || [],
    confidence_score: extractedData.confidence_score || 0.5,
    extraction_metadata: extractedData.metadata || {},
    is_verified: false
  };

  // Note: These tables (lawyer_bio_extractions, lawyer_education_details, lawyer_work_experience) 
  // don't exist in the current schema. Commenting out to fix TypeScript errors.
  // Uncomment and create the tables if you need this functionality.
  
  /*
  const { data, error } = await supabaseClient
    .from('lawyer_bio_extractions')
    .insert(insertData as any);

  if (error) {
    console.error('Error storing bio data:', error);
    throw new Error('Failed to store bio data');
  }

  // Store detailed education data
  if (extractedData.detailed_education && extractedData.detailed_education.length > 0) {
    const educationData = extractedData.detailed_education.map(edu => ({
      lawyer_v2_id,
      source_type,
      source_url,
      ...edu
    }));

    await supabaseClient
      .from('lawyer_education_details')
      .insert(educationData as any);
  }

  // Store work experience data
  if (extractedData.detailed_work_history && extractedData.detailed_work_history.length > 0) {
    const workData = extractedData.detailed_work_history.map(work => ({
      lawyer_v2_id,
      source_type,
      source_url,
      ...work
    }));

    await supabaseClient
      .from('lawyer_work_experience')
      .insert(workData as any);
  }
  */
  
  console.log('Bio data storage skipped - tables not yet created in schema');

  return null;
}
