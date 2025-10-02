
import type { ExtractedBioData } from './types.ts';
import { extractGender, calculateConfidence } from './helpers.ts';

export async function extractFromTwitter(url: string): Promise<ExtractedBioData | null> {
  console.log(`Starting Twitter extraction from: ${url}`);
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      console.log(`HTTP error: ${response.status} ${response.statusText}`);
      return null;
    }
    
    const html = await response.text();
    console.log(`Retrieved Twitter HTML content (${html.length} characters)`);
    
    // Twitter/X has limited public access
    const extractedData: ExtractedBioData = {
      practice_areas: [],
      gender: extractGender(html),
      years_experience: null,
      education: [],
      detailed_education: [],
      specializations: [],
      firm_info: {},
      bio_text: null,
      work_history: [],
      detailed_work_history: [],
      awards: [],
      certifications: [],
      publications: [],
      bar_admissions: [],
      professional_associations: [],
      external_reviews: [],
      notable_cases: [],
      languages_spoken: [],
      honors: [],
      confidence_score: 0.1,
      metadata: {
        source: 'twitter',
        extracted_at: new Date().toISOString(),
        url,
        note: 'Limited extraction due to Twitter/X access restrictions'
      }
    };
    
    console.log(`Twitter extraction completed with minimal data`);
    return extractedData;
    
  } catch (error) {
    console.error('Error in Twitter extraction:', error);
    return null;
  }
}
