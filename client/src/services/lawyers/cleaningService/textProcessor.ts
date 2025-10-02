
import { validPracticeAreas, normalizationMap } from './constants';
import { containsLegalKeywords } from './validation';

// Basic text cleaning
export function basicClean(text: string): string | null {
  let cleaned = text.trim();
  
  // Remove common prefixes
  cleaned = cleaned.replace(/^(practice\s+areas?:?\s*|areas?\s+of\s+law:?\s*|specializes?\s+in:?\s*|focus(?:es)?\s+(?:on|in):?\s*)/i, '');
  
  // Remove common suffixes
  cleaned = cleaned.replace(/\s+(law|attorney|lawyer|legal\s+services?)$/i, '');
  
  // Clean up whitespace and punctuation
  cleaned = cleaned.replace(/[^\w\s&/-]/g, ' ').replace(/\s+/g, ' ').trim();
  
  // Final length check - increased limit
  if (cleaned.length < 3 || cleaned.length > 100) {
    return null;
  }

  return cleaned;
}

// Normalize to standard practice area terms
export function normalizeToStandard(text: string): string | null {
  const lower = text.toLowerCase().trim();
  
  // Check direct normalization map first
  if (normalizationMap.has(lower)) {
    return normalizationMap.get(lower)!;
  }

  // Check for partial matches in normalization map
  for (const [key, value] of normalizationMap.entries()) {
    if (lower.includes(key) || key.includes(lower)) {
      return value;
    }
  }

  // Check against valid practice areas (case insensitive)
  for (const validArea of validPracticeAreas) {
    if (validArea.toLowerCase() === lower) {
      return validArea;
    }
  }

  // Check for partial matches with valid practice areas
  for (const validArea of validPracticeAreas) {
    const validLower = validArea.toLowerCase();
    if (validLower.includes(lower) || lower.includes(validLower)) {
      return validArea;
    }
  }

  // If no match found but contains legal keywords, convert to title case
  if (containsLegalKeywords(lower)) {
    return toTitleCase(text);
  }

  return null;
}

// Convert to title case
export function toTitleCase(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
