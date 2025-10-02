
import type { ExtractedBioData } from './types.ts';
import { extractGender, extractYearsExperience, calculateConfidence } from './helpers.ts';

export async function extractFromJustia(url: string): Promise<ExtractedBioData | null> {
  console.log(`Starting Justia extraction from: ${url}`);
  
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
    console.log(`Retrieved HTML content (${html.length} characters)`);
    
    // Extract practice areas
    const practiceAreas: string[] = [];
    const practiceAreaMatches = html.match(/<div[^>]*class="[^"]*practice-area[^"]*"[^>]*>([^<]+)<\/div>/gi) || [];
    practiceAreaMatches.forEach(match => {
      const text = match.replace(/<[^>]+>/g, '').trim();
      if (text && text.length > 2) {
        practiceAreas.push(text);
      }
    });
    
    // Extract bio text
    let bioText = '';
    const bioMatch = html.match(/<div[^>]*class="[^"]*(?:bio|about|description)[^"]*"[^>]*>(.*?)<\/div>/is);
    if (bioMatch) {
      bioText = bioMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
    
    // Extract education
    const education: string[] = [];
    const educationMatches = html.match(/<div[^>]*class="[^"]*education[^"]*"[^>]*>([^<]+)<\/div>/gi) || [];
    educationMatches.forEach(match => {
      const text = match.replace(/<[^>]+>/g, '').trim();
      if (text && text.length > 2) {
        education.push(text);
      }
    });
    
    // Extract work history
    const workHistory: string[] = [];
    const workMatches = html.match(/<div[^>]*class="[^"]*(?:work|experience|position)[^"]*"[^>]*>([^<]+)<\/div>/gi) || [];
    workMatches.forEach(match => {
      const text = match.replace(/<[^>]+>/g, '').trim();
      if (text && text.length > 2) {
        workHistory.push(text);
      }
    });
    
    const extractedData: ExtractedBioData = {
      practice_areas: practiceAreas,
      gender: extractGender(html),
      years_experience: extractYearsExperience(html),
      education,
      detailed_education: [],
      specializations: [],
      firm_info: {},
      bio_text: bioText || null,
      work_history: workHistory,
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
      confidence_score: calculateConfidence({
        practiceAreas,
        bioText,
        education,
        workHistory,
        awards: []
      }),
      metadata: {
        source: 'justia',
        extracted_at: new Date().toISOString(),
        url
      }
    };
    
    console.log(`Extraction completed. Found ${practiceAreas.length} practice areas, bio length: ${bioText.length}`);
    return extractedData;
    
  } catch (error) {
    console.error('Error in Justia extraction:', error);
    return null;
  }
}
