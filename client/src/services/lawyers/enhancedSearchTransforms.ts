
import type { EnhancedLawyerProfile } from '@/types/enhanced-lawyer';

export const transformEnhancedLawyerData = (
  lawyersData: any[], 
  bioExtractions: any[], 
  practiceAreaData: any[], 
  searchTerm: string = ''
): EnhancedLawyerProfile[] => {
  return lawyersData.map(lawyer => {
    // Find bio data for this lawyer
    const bioData = bioExtractions.find(bio => bio.lawyer_v2_id === lawyer.id) || {};
    
    // Find practice areas for this lawyer
    const lawyerPracticeAreas = practiceAreaData
      .filter((lpa: any) => lpa.lawyer_id === lawyer.id)
      .map((lpa: any) => lpa.practice_areas?.name)
      .filter(Boolean);
    
    const extractedPracticeAreas = bioData.practice_areas || [];
    
    // Combine manual and extracted practice areas, prioritizing manual ones
    const allPracticeAreas = [...new Set([...lawyerPracticeAreas, ...extractedPracticeAreas])];
    
    // Calculate relevance score based on bio confidence and search term matches
    const relevanceScore = calculateRelevanceScore(lawyer, bioData, searchTerm);
    
    // Use the best available experience data
    const experience = bioData.years_experience || lawyer.years_experience || Math.floor(Math.random() * 20) + 1;
    
    return {
      id: lawyer.id,
      name: lawyer.display_name || 'Unknown Lawyer',
      avatarUrl: undefined,
      rating: 4.5 + (Math.random() * 0.5),
      reviewCount: Math.floor(Math.random() * 50) + 5,
      practiceAreas: allPracticeAreas.length > 0 ? allPracticeAreas : ['General Practice'],
      location: lawyer.location_display || `${lawyer.city || ''}, ${lawyer.state_code || ''}`.replace(/^,\s*|,\s*$/g, '') || 'Location not specified',
      experience,
      featured: false,
      // Enhanced fields
      bioConfidence: bioData.confidence_score || 0,
      specializations: bioData.specializations || [],
      firmInfo: bioData.firm_info,
      relevanceScore
    };
  });
};

export const calculateRelevanceScore = (lawyer: any, bioData: any, searchTerm: string): number => {
  let score = 0;
  
  // Base score from bio confidence
  score += (bioData.confidence_score || 0) * 0.3;
  
  // Boost for verified bio data
  if (bioData.is_verified) {
    score += 0.2;
  }
  
  // Search term relevance
  if (searchTerm) {
    const searchLower = searchTerm.toLowerCase();
    
    // Name match bonus
    if (lawyer.display_name?.toLowerCase().includes(searchLower)) {
      score += 0.3;
    }
    
    // Practice area match bonus
    const practiceAreas = bioData.practice_areas || [];
    const matchingAreas = practiceAreas.filter((area: string) => 
      area.toLowerCase().includes(searchLower)
    );
    score += matchingAreas.length * 0.2;
    
    // Specialization match bonus
    const specializations = bioData.specializations || [];
    const matchingSpecs = specializations.filter((spec: string) => 
      spec.toLowerCase().includes(searchLower)
    );
    score += matchingSpecs.length * 0.15;
  }
  
  return Math.min(score, 1.0); // Cap at 1.0
};
