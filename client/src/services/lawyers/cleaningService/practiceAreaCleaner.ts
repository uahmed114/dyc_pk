
import type { CleanedPracticeArea } from './types';
import { validPracticeAreas, normalizationMap } from './constants';
import { isObviousNoise, calculateConfidence } from './validation';
import { basicClean, normalizeToStandard } from './textProcessor';

// Enhanced practice area text cleaning
export function cleanPracticeAreaText(text: string): CleanedPracticeArea | null {
  if (!text || typeof text !== 'string') {
    return null;
  }

  const original = text.trim();
  
  // Phase 1: Aggressive filtering - reject obvious noise
  if (isObviousNoise(original)) {
    return null;
  }

  // Phase 2: Clean and normalize
  const cleaned = basicClean(original);
  if (!cleaned) {
    return null;
  }

  // Phase 3: Normalize to standard terms
  const normalized = normalizeToStandard(cleaned);
  if (!normalized) {
    return null;
  }

  // Phase 4: Validate against legal terminology
  const confidence = calculateConfidence(normalized, original, validPracticeAreas, normalizationMap);
  if (confidence < 0.5) {
    return null;
  }

  return {
    original,
    cleaned: normalized,
    confidence,
    reason: 'Passed all validation checks'
  };
}
