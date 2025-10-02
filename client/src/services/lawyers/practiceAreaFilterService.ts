

export interface PracticeAreaMapping {
  unwantedTerms: string[];
  mappings: Record<string, string>;
}

// Define unwanted terms and their mappings
const PRACTICE_AREA_CLEANUP: PracticeAreaMapping = {
  // Terms to completely remove (URLs, fragments, etc.)
  unwantedTerms: [
    // HTTP/HTTPS URLs
    'http',
    'https',
    // Generic fragments
    'areas of law',
    'chief of',
    'namely defending',
    // Overly specific fragments
    'and foster parents',
    'car wrecks and',
    'pedestrian or bicycle',
  ],
  
  // Mappings from messy terms to clean standard terms
  mappings: {
    // Focus on patterns - extract the core practice area
    'focus on family': 'Family Law',
    'focus on business': 'Business Law',
    'focus on personal injury': 'Personal Injury',
    'focus on criminal': 'Criminal Law',
    'focus on corporate': 'Corporate Law',
    'focus on real estate': 'Real Estate Law',
    'focus on employment': 'Employment Law',
    'focus on immigration': 'Immigration Law',
    'focus on estate planning': 'Estate Planning',
    'focus on tax': 'Tax Law',
    'focus on bankruptcy': 'Bankruptcy Law',
    'focus on intellectual property': 'Intellectual Property',
    
    // Traffic and vehicle-related accidents
    'car wrecks and other vehicle accidents': 'Traffic Violations',
    'truck accidents': 'Traffic Violations',
    'vehicle accidents': 'Traffic Violations',
    'car accidents': 'Traffic Violations',
    'motorcycle accidents': 'Traffic Violations',
    'pedestrian or bicycle accident': 'Traffic Violations',
    'auto accidents': 'Traffic Violations',
    'motor vehicle accidents': 'Traffic Violations',
    
    // Workers' Compensation variations (including the requested mapping)
    'worklocation type legals': 'Workers\' Compensation',
    'worklocation': 'Workers\' Compensation',
    'workplace legal': 'Workers\' Compensation',
    'work injury': 'Workers\' Compensation',
    'workers compensation': 'Workers\' Compensation',
    'workers comp': 'Workers\' Compensation',
    'workplace injury': 'Workers\' Compensation',
    
    // Family law variations
    'and foster parents in cps and private custody cases': 'Child Custody',
    'child custody and support': 'Child Custody',
    'divorce and family': 'Family Law',
    
    // General practice area cleanup
    'areas of law including family': 'Family Law',
    'areas of law including criminal': 'Criminal Law',
    'areas of law including business': 'Business Law',
    'areas of law including personal injury': 'Personal Injury',
    
    // Firm names that got mixed into practice areas (using contains logic)
    'gaylen': 'General Practice',
    'galyen': 'General Practice',
    
    // Other common messy patterns
    'dui and dwi': 'DUI/DWI',
    'personal injury and wrongful death': 'Personal Injury',
    'medical malpractice': 'Medical Malpractice',
  }
};

export const practiceAreaFilterService = {
  // Check if a practice area should be filtered out
  shouldFilterOut(practiceAreaName: string): boolean {
    const lowerName = practiceAreaName.toLowerCase().trim();
    
    // Filter out URLs
    if (lowerName.startsWith('http://') || lowerName.startsWith('https://')) {
      return true;
    }
    
    // Filter out very short or empty strings
    if (lowerName.length < 3) {
      return true;
    }
    
    // Filter out unwanted terms using contains logic
    return PRACTICE_AREA_CLEANUP.unwantedTerms.some(term => 
      lowerName.includes(term.toLowerCase())
    );
  },
  
  // Map a practice area to its standard form
  mapToStandard(practiceAreaName: string): string | null {
    const lowerName = practiceAreaName.toLowerCase().trim();
    
    // Handle "focus on" patterns more broadly using contains logic
    if (lowerName.includes('focus on')) {
      // Check if we have a specific mapping for any focus pattern using contains
      for (const [messy, clean] of Object.entries(PRACTICE_AREA_CLEANUP.mappings)) {
        if (messy.toLowerCase().includes('focus on') && lowerName.includes(messy.toLowerCase())) {
          return clean;
        }
      }
      
      // If no specific mapping, try to extract the core area using contains logic
      if (lowerName.includes('family')) return 'Family Law';
      if (lowerName.includes('business') || lowerName.includes('corporate')) return 'Business Law';
      if (lowerName.includes('personal injury') || lowerName.includes('injury')) return 'Personal Injury';
      if (lowerName.includes('criminal')) return 'Criminal Law';
      if (lowerName.includes('real estate') || lowerName.includes('property')) return 'Real Estate Law';
      if (lowerName.includes('employment') || lowerName.includes('labor')) return 'Employment Law';
      if (lowerName.includes('immigration')) return 'Immigration Law';
      if (lowerName.includes('estate') || lowerName.includes('wills')) return 'Estate Planning';
      if (lowerName.includes('tax')) return 'Tax Law';
      if (lowerName.includes('bankruptcy')) return 'Bankruptcy Law';
      if (lowerName.includes('intellectual property') || lowerName.includes('ip')) return 'Intellectual Property';
      
      // If we can't extract a meaningful area, filter it out
      return null;
    }
    
    // Check direct mappings using contains logic
    for (const [messy, clean] of Object.entries(PRACTICE_AREA_CLEANUP.mappings)) {
      if (lowerName.includes(messy.toLowerCase())) {
        return clean;
      }
    }
    
    // If no mapping found and should be filtered out, return null
    if (this.shouldFilterOut(practiceAreaName)) {
      return null;
    }
    
    // Return original if it's clean (capitalize first letter of each word)
    return practiceAreaName
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  },
  
  // Clean and aggregate practice areas
  cleanPracticeAreas(practiceAreas: string[]): { name: string; count: number }[] {
    const aggregated = new Map<string, number>();
    
    practiceAreas.forEach(area => {
      const cleaned = this.mapToStandard(area);
      if (cleaned) {
        aggregated.set(cleaned, (aggregated.get(cleaned) || 0) + 1);
      }
    });
    
    return Array.from(aggregated.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  },
  
  // Get all possible search terms for a standard term - ENHANCED for better matching
  getSearchTermsForStandard(standardTerm: string): string[] {
    const terms = [standardTerm];
    
    // Add all messy terms that map to this standard term
    for (const [messy, clean] of Object.entries(PRACTICE_AREA_CLEANUP.mappings)) {
      if (clean === standardTerm) {
        terms.push(messy);
      }
    }
    
    // Add keyword-based search terms for better database matching
    const lowerStandard = standardTerm.toLowerCase();
    
    // Family Law variations
    if (lowerStandard.includes('family')) {
      terms.push('family', 'divorce', 'custody', 'adoption', 'matrimonial', 'domestic');
    }
    
    // Criminal Law variations
    if (lowerStandard.includes('criminal')) {
      terms.push('criminal', 'defense', 'dui', 'dwi', 'felony', 'misdemeanor');
    }
    
    // Personal Injury variations
    if (lowerStandard.includes('personal injury')) {
      terms.push('personal injury', 'injury', 'accident', 'negligence', 'tort', 'wrongful death');
    }
    
    // Business Law variations
    if (lowerStandard.includes('business')) {
      terms.push('business', 'corporate', 'commercial', 'contract', 'entity');
    }
    
    // Real Estate variations
    if (lowerStandard.includes('real estate')) {
      terms.push('real estate', 'property', 'land', 'closing', 'title');
    }
    
    // Employment Law variations
    if (lowerStandard.includes('employment')) {
      terms.push('employment', 'labor', 'workplace', 'discrimination', 'wrongful termination');
    }
    
    // Workers' Compensation variations
    if (lowerStandard.includes('workers') || lowerStandard.includes('compensation')) {
      terms.push('workers compensation', 'workers comp', 'workplace injury', 'work injury', 'worklocation');
    }
    
    console.log(`Search terms for "${standardTerm}":`, terms);
    return terms;
  },

  // New method: Get database search patterns for flexible matching
  getDatabaseSearchPatterns(standardTerm: string): string[] {
    const searchTerms = this.getSearchTermsForStandard(standardTerm);
    const patterns: string[] = [];
    
    // Create patterns that can match messy database entries
    searchTerms.forEach(term => {
      const lowerTerm = term.toLowerCase();
      
      // Add the term itself
      patterns.push(lowerTerm);
      
      // Add partial matches for common patterns
      const words = lowerTerm.split(' ');
      words.forEach(word => {
        if (word.length > 3) { // Only meaningful words
          patterns.push(word);
        }
      });
    });
    
    // Remove duplicates
    return [...new Set(patterns)];
  }
};

