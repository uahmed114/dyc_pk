// US States mapping for intelligent location parsing
const US_STATES: Record<string, string> = {
  'alabama': 'AL',
  'alaska': 'AK',
  'arizona': 'AZ',
  'arkansas': 'AR',
  'california': 'CA',
  'colorado': 'CO',
  'connecticut': 'CT',
  'delaware': 'DE',
  'florida': 'FL',
  'georgia': 'GA',
  'hawaii': 'HI',
  'idaho': 'ID',
  'illinois': 'IL',
  'indiana': 'IN',
  'iowa': 'IA',
  'kansas': 'KS',
  'kentucky': 'KY',
  'louisiana': 'LA',
  'maine': 'ME',
  'maryland': 'MD',
  'massachusetts': 'MA',
  'michigan': 'MI',
  'minnesota': 'MN',
  'mississippi': 'MS',
  'missouri': 'MO',
  'montana': 'MT',
  'nebraska': 'NE',
  'nevada': 'NV',
  'new hampshire': 'NH',
  'new jersey': 'NJ',
  'new mexico': 'NM',
  'new york': 'NY',
  'north carolina': 'NC',
  'north dakota': 'ND',
  'ohio': 'OH',
  'oklahoma': 'OK',
  'oregon': 'OR',
  'pennsylvania': 'PA',
  'rhode island': 'RI',
  'south carolina': 'SC',
  'south dakota': 'SD',
  'tennessee': 'TN',
  'texas': 'TX',
  'utah': 'UT',
  'vermont': 'VT',
  'virginia': 'VA',
  'washington': 'WA',
  'west virginia': 'WV',
  'wisconsin': 'WI',
  'wyoming': 'WY',
  'district of columbia': 'DC'
};

// State abbreviations to full names
const STATE_CODES: Record<string, string> = {
  'AL': 'Alabama',
  'AK': 'Alaska',
  'AZ': 'Arizona',
  'AR': 'Arkansas',
  'CA': 'California',
  'CO': 'Colorado',
  'CT': 'Connecticut',
  'DE': 'Delaware',
  'FL': 'Florida',
  'GA': 'Georgia',
  'HI': 'Hawaii',
  'ID': 'Idaho',
  'IL': 'Illinois',
  'IN': 'Indiana',
  'IA': 'Iowa',
  'KS': 'Kansas',
  'KY': 'Kentucky',
  'LA': 'Louisiana',
  'ME': 'Maine',
  'MD': 'Maryland',
  'MA': 'Massachusetts',
  'MI': 'Michigan',
  'MN': 'Minnesota',
  'MS': 'Mississippi',
  'MO': 'Missouri',
  'MT': 'Montana',
  'NE': 'Nebraska',
  'NV': 'Nevada',
  'NH': 'New Hampshire',
  'NJ': 'New Jersey',
  'NM': 'New Mexico',
  'NY': 'New York',
  'NC': 'North Carolina',
  'ND': 'North Dakota',
  'OH': 'Ohio',
  'OK': 'Oklahoma',
  'OR': 'Oregon',
  'PA': 'Pennsylvania',
  'RI': 'Rhode Island',
  'SC': 'South Carolina',
  'SD': 'South Dakota',
  'TN': 'Tennessee',
  'TX': 'Texas',
  'UT': 'Utah',
  'VT': 'Vermont',
  'VA': 'Virginia',
  'WA': 'Washington',
  'WV': 'West Virginia',
  'WI': 'Wisconsin',
  'WY': 'Wyoming',
  'DC': 'District of Columbia'
};

export interface LocationParseResult {
  stateCodes: string[];
  remainingLocation: string;
}

export const locationParser = {
  /**
   * Parse a location string and extract state codes
   * @param locationTerm - The location search term
   * @returns Object with extracted state codes and remaining location text
   */
  parseLocation(locationTerm: string): LocationParseResult {
    if (!locationTerm || typeof locationTerm !== 'string') {
      return { stateCodes: [], remainingLocation: '' };
    }

    const normalizedLocation = locationTerm.toLowerCase().trim();
    const foundStates: string[] = [];
    let remainingLocation = locationTerm;

    // Check for state abbreviations (case-insensitive)
    const stateAbbrevRegex = /\b([A-Z]{2})\b/gi;
    const abbrevMatches = Array.from(locationTerm.matchAll(stateAbbrevRegex));
    
    abbrevMatches.forEach(match => {
      const abbrev = match[1].toUpperCase();
      if (STATE_CODES[abbrev]) {
        foundStates.push(abbrev);
        // Remove the abbreviation from the remaining location
        remainingLocation = remainingLocation.replace(new RegExp(`\\b${abbrev}\\b`, 'gi'), '').trim();
      }
    });

    // Check for full state names
    Object.entries(US_STATES).forEach(([stateName, stateCode]) => {
      if (normalizedLocation.includes(stateName) && !foundStates.includes(stateCode)) {
        foundStates.push(stateCode);
        // Remove the state name from the remaining location
        remainingLocation = remainingLocation.replace(new RegExp(stateName, 'gi'), '').trim();
      }
    });

    // Clean up remaining location (remove extra spaces, commas)
    remainingLocation = remainingLocation
      .replace(/,\s*,/g, ',') // Remove double commas
      .replace(/^\s*,\s*|\s*,\s*$/g, '') // Remove leading/trailing commas
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();

    console.log('🗺️ Location parsing result:', {
      original: locationTerm,
      foundStates,
      remainingLocation
    });

    return {
      stateCodes: [...new Set(foundStates)], // Remove duplicates
      remainingLocation
    };
  },

  /**
   * Get state name from state code
   */
  getStateName(stateCode: string): string {
    return STATE_CODES[stateCode.toUpperCase()] || stateCode;
  },

  /**
   * Get state code from state name
   */
  getStateCode(stateName: string): string | null {
    const normalizedName = stateName.toLowerCase().trim();
    return US_STATES[normalizedName] || null;
  },

  /**
   * Check if a string contains any state information
   */
  containsStateInfo(locationTerm: string): boolean {
    const parseResult = this.parseLocation(locationTerm);
    return parseResult.stateCodes.length > 0;
  }
};