
import { legalKeywords } from './constants';

// Check if text is obvious noise that should be rejected immediately
export function isObviousNoise(text: string): boolean {
  const lower = text.toLowerCase();
  
  // Reject if matches noise patterns
  const noisePatterns = [
    // Numbers and coordinates
    /^\d+$/,
    /\d{5,}/,  // Long numbers (zip codes, phone numbers, etc.)
    /\d+\.\d+/,  // Decimal numbers (coordinates, etc.)
    /-?\d+\.\d+,-?\d+\.\d+/,  // Coordinates
    
    // HTML and markup
    /<[^>]*>/,
    /&\w+;/,
    /\{|\}/,
    /\[|\]/,
    
    // URLs and emails
    /https?:\/\//,
    /www\./,
    /@\w+\./,
    /\.com|\.org|\.net|\.edu/,
    
    // Address patterns
    /\d+\s+(street|st|avenue|ave|road|rd|lane|ln|drive|dr|blvd|boulevard)/i,
    /\b\d{5}(-\d{4})?\b/,  // Zip codes
    
    // Promotional/marketing language
    /free\s+consultation/i,
    /call\s+now/i,
    /contact\s+us/i,
    /years?\s+of\s+experience/i,
    /experienced\s+attorney/i,
    /certified|licensed|admitted/i,
    /serving|located|office/i,
    
    // Biographical information
    /graduated|university|college|school/i,
    /born\s+in|native\s+of/i,
    /speaks\s+\w+/i,
    /fluent\s+in/i,
    
    // Full sentences (contains common sentence structures)
    /\b(the|a|an)\s+\w+.*\b(is|are|was|were|has|have|will|would|can|could)\b/i,
    /\bhe\s|she\s|his\s|her\s|him\s|herself\s|himself\s/i
  ];

  // Check against noise patterns
  for (const pattern of noisePatterns) {
    if (pattern.test(text)) {
      return true;
    }
  }

  // Length checks - increased limits to be less aggressive
  if (text.length < 3 || text.length > 100) {
    return true;
  }

  // Word count check - increased to allow longer phrases like "Personal Injury Law"
  const wordCount = text.split(/\s+/).length;
  if (wordCount > 8) {
    return true;
  }

  // Check for non-legal content - made less aggressive
  if (containsNonLegalContent(lower)) {
    return true;
  }

  return false;
}

// Check if text contains non-legal content - made less aggressive
export function containsNonLegalContent(text: string): boolean {
  const nonLegalTerms = [
    'longitude', 'latitude', 'postal', 'zip code', 'coordinates',
    'email', 'phone', 'website', 'address', 'street', 'avenue',
    'boulevard', 'drive', 'road', 'lane', 'city', 'state',
    'graduated', 'university', 'college', 'school', 'degree',
    'born', 'native', 'speaks', 'fluent', 'language',
    'hobby', 'interest', 'enjoy', 'vacation', 'travel', 'sport', 'music', 'art',
    'consultation', 'contact', 'call', 'office', 'serving'
  ];

  return nonLegalTerms.some(term => text.includes(term));
}

// Check if text contains legal keywords
export function containsLegalKeywords(text: string): boolean {
  return Array.from(legalKeywords).some(keyword => 
    text.includes(keyword)
  );
}

// Calculate confidence score
export function calculateConfidence(cleaned: string, original: string, validPracticeAreas: Set<string>, normalizationMap: Map<string, string>): number {
  let confidence = 0.5; // Base confidence
  
  // Higher confidence for exact matches with valid practice areas
  if (validPracticeAreas.has(cleaned)) {
    confidence += 0.3;
  }
  
  // Higher confidence for normalized terms
  if (Array.from(normalizationMap.values()).includes(cleaned)) {
    confidence += 0.2;
  }
  
  // Higher confidence for containing legal keywords
  if (containsLegalKeywords(cleaned.toLowerCase())) {
    confidence += 0.1;
  }
  
  // Lower confidence for very short terms
  if (cleaned.length < 5) {
    confidence -= 0.1;
  }
  
  // Higher confidence for standard legal formatting
  if (/^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/.test(cleaned)) {
    confidence += 0.1;
  }
  
  return Math.min(confidence, 1.0);
}
