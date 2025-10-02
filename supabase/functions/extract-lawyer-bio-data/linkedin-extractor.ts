
import type { ExtractedBioData } from './types.ts';
import { extractGender, calculateConfidence } from './helpers.ts';

export async function extractFromLinkedIn(url: string): Promise<ExtractedBioData | null> {
  console.log(`Starting LinkedIn extraction from: ${url}`);
  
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
    console.log(`Retrieved LinkedIn HTML content (${html.length} characters)`);
    
    // Extract basic info (LinkedIn has limited public access)
    const practiceAreas: string[] = [];
    const specializations: string[] = [];
    
    // Try to extract from title or headline
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      const title = titleMatch[1];
      if (title.includes('Attorney') || title.includes('Lawyer')) {
        const legalTerms = title.match(/\b(?:Criminal|Civil|Corporate|Family|Immigration|Personal Injury|Real Estate|Employment|Tax|Bankruptcy|IP|Intellectual Property)\b/gi);
        if (legalTerms) {
          practiceAreas.push(...legalTerms);
        }
      }
    }
    
    const extractedData: ExtractedBioData = {
      practice_areas: practiceAreas,
      gender: extractGender(html),
      years_experience: null,
      education: [],
      detailed_education: [],
      specializations,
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
      confidence_score: calculateConfidence({
        practiceAreas,
        bioText: '',
        education: [],
        workHistory: [],
        awards: []
      }),
      metadata: {
        source: 'linkedin',
        extracted_at: new Date().toISOString(),
        url,
        note: 'Limited extraction due to LinkedIn access restrictions'
      }
    };
    
    console.log(`LinkedIn extraction completed with limited data`);
    return extractedData;
    
  } catch (error) {
    console.error('Error in LinkedIn extraction:', error);
    return null;
  }
}
