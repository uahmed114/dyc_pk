import { supabase } from '@/integrations/supabase/client';

export interface PracticeAreaMapping {
  id: string;
  original_practice_area_id: string;
  standardized_practice_area_id: string;
  mapping_type: 'automatic' | 'manual' | 'fuzzy_match' | 'keyword_extraction';
  confidence_score: number;
  approved_by?: string;
  approved_at?: string;
  original_name: string;
  standardized_name: string;
}

export interface GroupingSuggestion {
  original_practice_area_id: string;
  original_name: string;
  suggested_standardized_id: string;
  suggested_standardized_name: string;
  confidence_score: number;
  mapping_type: 'fuzzy_match' | 'keyword_extraction' | 'exact_match';
  reason: string;
}

// Fuzzy string matching using Levenshtein distance
function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i += 1) {
    matrix[0][i] = i;
  }
  
  for (let j = 0; j <= str2.length; j += 1) {
    matrix[j][0] = j;
  }
  
  for (let j = 1; j <= str2.length; j += 1) {
    for (let i = 1; i <= str1.length; i += 1) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }
  
  return matrix[str2.length][str1.length];
}

function similarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) {
    return 1.0;
  }
  
  return (longer.length - levenshteinDistance(longer, shorter)) / longer.length;
}

// Normalize text for comparison
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Extract keywords from practice area names
function extractKeywords(text: string): string[] {
  const normalized = normalizeText(text);
  const commonWords = new Set(['law', 'legal', 'attorney', 'lawyer', 'and', 'or', 'the', 'of', 'in', 'for', 'to']);
  
  return normalized
    .split(' ')
    .filter(word => word.length > 2 && !commonWords.has(word))
    .filter(Boolean);
}

export class PracticeAreaGroupingService {
  // Generate automatic mapping suggestions
  static async generateMappingSuggestions(): Promise<GroupingSuggestion[]> {
    try {
      // Get all unmapped practice areas
      const { data: existingMappings } = await supabase
        .from('practice_area_mappings')
        .select('original_practice_area_id');

      const mappedIds = new Set(existingMappings?.map(m => m.original_practice_area_id) || []);
      
      const { data: practiceAreas, error: paError } = await supabase
        .from('practice_areas')
        .select('id, name');

      if (paError) throw paError;

      // Get all standardized practice areas
      const { data: standardizedAreas, error: saError } = await supabase
        .from('standardized_practice_areas')
        .select('id, name')
        .eq('is_active', true);

      if (saError) throw saError;

      const suggestions: GroupingSuggestion[] = [];

      // Filter out already mapped practice areas
      const unmappedPracticeAreas = practiceAreas?.filter(pa => !mappedIds.has(pa.id)) || [];

      for (const practiceArea of unmappedPracticeAreas) {
        const bestMatch = this.findBestMatch(practiceArea, standardizedAreas || []);
        if (bestMatch) {
          suggestions.push(bestMatch);
        }
      }

      return suggestions.sort((a, b) => b.confidence_score - a.confidence_score);
    } catch (error) {
      console.error('Error generating mapping suggestions:', error);
      return [];
    }
  }

  // Find best match for a practice area
  private static findBestMatch(
    practiceArea: { id: string; name: string },
    standardizedAreas: { id: string; name: string }[]
  ): GroupingSuggestion | null {
    let bestMatch: GroupingSuggestion | null = null;
    let highestScore = 0;

    const originalNormalized = normalizeText(practiceArea.name);
    const originalKeywords = extractKeywords(practiceArea.name);

    for (const standardized of standardizedAreas) {
      const standardizedNormalized = normalizeText(standardized.name);
      
      // Check for exact match
      if (originalNormalized === standardizedNormalized) {
        return {
          original_practice_area_id: practiceArea.id,
          original_name: practiceArea.name,
          suggested_standardized_id: standardized.id,
          suggested_standardized_name: standardized.name,
          confidence_score: 1.0,
          mapping_type: 'exact_match',
          reason: 'Exact match found'
        };
      }

      // Fuzzy string matching
      const fuzzyScore = similarity(originalNormalized, standardizedNormalized);
      if (fuzzyScore > 0.7 && fuzzyScore > highestScore) {
        highestScore = fuzzyScore;
        bestMatch = {
          original_practice_area_id: practiceArea.id,
          original_name: practiceArea.name,
          suggested_standardized_id: standardized.id,
          suggested_standardized_name: standardized.name,
          confidence_score: fuzzyScore,
          mapping_type: 'fuzzy_match',
          reason: `Fuzzy match with ${(fuzzyScore * 100).toFixed(1)}% similarity`
        };
      }

      // Keyword-based matching
      const standardizedKeywords = extractKeywords(standardized.name);
      const keywordOverlap = originalKeywords.filter(keyword => 
        standardizedKeywords.some(stdKeyword => 
          similarity(keyword, stdKeyword) > 0.8
        )
      ).length;

      if (keywordOverlap > 0) {
        const keywordScore = keywordOverlap / Math.max(originalKeywords.length, standardizedKeywords.length);
        if (keywordScore > 0.5 && keywordScore > highestScore) {
          highestScore = keywordScore;
          bestMatch = {
            original_practice_area_id: practiceArea.id,
            original_name: practiceArea.name,
            suggested_standardized_id: standardized.id,
            suggested_standardized_name: standardized.name,
            confidence_score: keywordScore,
            mapping_type: 'keyword_extraction',
            reason: `Keyword overlap: ${keywordOverlap} matching terms`
          };
        }
      }
    }

    return bestMatch && bestMatch.confidence_score > 0.5 ? bestMatch : null;
  }

  // Apply a mapping
  static async applyMapping(
    originalPracticeAreaId: string,
    standardizedPracticeAreaId: string,
    mappingType: string,
    confidenceScore: number
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('practice_area_mappings')
        .insert({
          original_practice_area_id: originalPracticeAreaId,
          standardized_practice_area_id: standardizedPracticeAreaId,
          mapping_type: mappingType,
          confidence_score: confidenceScore
        });

      return !error;
    } catch (error) {
      console.error('Error applying mapping:', error);
      return false;
    }
  }

  // Bulk apply mappings
  static async bulkApplyMappings(suggestions: GroupingSuggestion[]): Promise<{
    success: number;
    failed: number;
  }> {
    let success = 0;
    let failed = 0;

    for (const suggestion of suggestions) {
      const applied = await this.applyMapping(
        suggestion.original_practice_area_id,
        suggestion.suggested_standardized_id,
        suggestion.mapping_type,
        suggestion.confidence_score
      );

      if (applied) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  // Get existing mappings
  static async getExistingMappings(): Promise<PracticeAreaMapping[]> {
    try {
      // Since this service is disabled, return empty mappings
      console.warn('practiceAreaGroupingService.getExistingMappings is disabled for refactoring');
      return [];
    } catch (error) {
      console.error('Error fetching existing mappings:', error);
      return [];
    }
  }

  // Get mapping statistics
  static async getMappingStats(): Promise<{
    total_practice_areas: number;
    mapped_practice_areas: number;
    unmapped_practice_areas: number;
    total_standardized_areas: number;
  }> {
    try {
      const [
        { count: totalPracticeAreas },
        { count: mappedPracticeAreas },
        { count: totalStandardizedAreas }
      ] = await Promise.all([
        supabase.from('practice_areas').select('*', { count: 'exact', head: true }),
        supabase.from('practice_area_mappings').select('original_practice_area_id', { count: 'exact', head: true }),
        supabase.from('standardized_practice_areas').select('*', { count: 'exact', head: true })
      ]);

      return {
        total_practice_areas: totalPracticeAreas || 0,
        mapped_practice_areas: mappedPracticeAreas || 0,
        unmapped_practice_areas: (totalPracticeAreas || 0) - (mappedPracticeAreas || 0),
        total_standardized_areas: totalStandardizedAreas || 0
      };
    } catch (error) {
      console.error('Error fetching mapping stats:', error);
      return {
        total_practice_areas: 0,
        mapped_practice_areas: 0,
        unmapped_practice_areas: 0,
        total_standardized_areas: 0
      };
    }
  }
}