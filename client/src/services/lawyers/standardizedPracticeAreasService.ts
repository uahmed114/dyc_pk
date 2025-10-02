import { supabase } from '@/integrations/supabase/client';

export interface PracticeAreaFilter {
  id: string;
  name: string;
  slug: string;
  count: number;
  lawyerCount?: number; // Add optional property for backward compatibility
}

export interface PracticeAreaFilterStats {
  totalAreas: number;
  totalLawyers: number;
  filters: PracticeAreaFilter[];
}

export const standardizedPracticeAreasService = {
  // Get practice area filters with lawyer counts
  getPracticeAreaFilters: async (): Promise<PracticeAreaFilter[]> => {
    try {
      console.log('🏷️ [DEBUG] Starting getPracticeAreaFilters...');
      console.log('🏷️ Fetching practice area counts from lawyers table...');
      
      // Get all lawyers data efficiently
      const { data: lawyersData, error } = await supabase.rpc('search_lawyers_with_practice_areas', {
        limit_count: 1000
      });

      if (error) {
        console.error('Error fetching lawyers:', error);
        return [];
      }

      console.log(`🏷️ Found ${lawyersData?.length || 0} total lawyer records`);

      // Get active standardized practice areas
      const { data: practiceAreas, error: paError } = await supabase
        .from('standardized_practice_areas')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (paError) {
        console.error('Error fetching practice areas:', paError);
        return [];
      }

      // Count lawyers for each practice area by parsing the practice_areas string
      const practiceAreaCounts = new Map<string, number>();
      
      lawyersData?.forEach(lawyer => {
        const practiceAreasStr = lawyer.practice_areas || '';
        const areas = practiceAreasStr.split(',').map((area: string) => area.trim()).filter(Boolean);
        
        areas.forEach((areaName: string) => {
          // Direct name matching for exact matches
          const exactMatch = practiceAreas?.find(pa => 
            pa.name.toLowerCase() === areaName.toLowerCase()
          );
          
          if (exactMatch) {
            practiceAreaCounts.set(exactMatch.slug, (practiceAreaCounts.get(exactMatch.slug) || 0) + 1);
          } else {
            // Try partial matching for cases like "Civil, Criminal, Family" -> "Family Law"
            const partialMatch = practiceAreas?.find(pa => 
              areaName.toLowerCase().includes(pa.name.toLowerCase().replace(' law', '')) ||
              pa.name.toLowerCase().includes(areaName.toLowerCase())
            );
            
            if (partialMatch) {
              practiceAreaCounts.set(partialMatch.slug, (practiceAreaCounts.get(partialMatch.slug) || 0) + 1);
            }
          }
        });
      });

      // Build the filters with counts  
      const filters = practiceAreas?.map(area => ({
        id: area.id,
        name: area.name,
        slug: area.slug,
        count: practiceAreaCounts.get(area.slug) || 0,
        lawyerCount: practiceAreaCounts.get(area.slug) || 0 // Add for backward compatibility
      })) || [];

      // Filter out practice areas with no lawyers and sort by count
      const activeFilters = filters
        .filter(filter => filter.count > 0)
        .sort((a, b) => b.count - a.count);
      
      console.log(`🏷️ Returning ${activeFilters.length} practice areas with lawyers`);
      console.log('🏷️ [DEBUG] Final active filters:', activeFilters.map(f => `${f.name}: ${f.count}`));
      activeFilters.forEach(filter => 
        console.log(`  - ${filter.name}: ${filter.count} lawyers`)
      );
      
      return activeFilters;

    } catch (error) {
      console.error('Unexpected error in getPracticeAreaFilters:', error);
      return [];
    }
  },

  // Get unique standardized practice areas
  getUniqueStandardizedPracticeAreas: async (): Promise<Array<{id: string, name: string, slug: string}>> => {
    try {
      const { data, error } = await supabase
        .from('standardized_practice_areas')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting unique practice areas:', error);
      return [];
    }
  },

  // Search practice areas by keywords
  searchStandardizedPracticeAreasByKeywords: async (keywords: string[]): Promise<Array<{id: string, name: string, slug: string}>> => {
    try {
      if (!keywords.length) return [];

      const { data, error } = await supabase
        .from('standardized_practice_areas')
        .select('id, name, slug')
        .eq('is_active', true)
        .or(keywords.map(keyword => `name.ilike.%${keyword}%`).join(','));

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching practice areas:', error);
      return [];
    }
  },

  // Filter lawyers by standardized practice areas
  filterLawyersByStandardizedPracticeAreas: async (practiceAreaIds: string[]): Promise<string[]> => {
    try {
      if (!practiceAreaIds.length) return [];

      const { data, error } = await supabase
        .from('lawyer_practice_areas')
        .select('lawyer_id')
        .in('practice_area_id', practiceAreaIds);

      if (error) throw error;
      return (data || []).map(item => item.lawyer_id);
    } catch (error) {
      console.error('Error filtering lawyers by practice areas:', error);
      return [];
    }
  },

  // Get practice area filter stats
  getPracticeAreaFilterStats: async (): Promise<PracticeAreaFilterStats> => {
    try {
      const [practiceAreasResult, lawyersResult] = await Promise.all([
        supabase.from('standardized_practice_areas').select('id, name, slug').eq('is_active', true),
        supabase.from('lawyer_practice_areas').select(`
          lawyer_id, 
          practice_area_id,
          profiles!inner(
            user_type,
            is_verified,
            accepts_new_clients
          )
        `)
        .eq('profiles.user_type', 'lawyer')
        .eq('profiles.is_verified', true)
        .eq('profiles.accepts_new_clients', true)
      ]);

      if (practiceAreasResult.error) throw practiceAreasResult.error;
      if (lawyersResult.error) throw lawyersResult.error;

      const practiceAreas = practiceAreasResult.data || [];
      const connections = lawyersResult.data || [];

      // Count lawyers per practice area (only verified, active lawyers)
      const practiceAreaCounts = new Map<string, number>();
      connections.forEach(conn => {
        const current = practiceAreaCounts.get(conn.practice_area_id) || 0;
        practiceAreaCounts.set(conn.practice_area_id, current + 1);
      });

      // Get unique lawyer count
      const uniqueLawyers = new Set(connections.map(conn => conn.lawyer_id));

      const filters: PracticeAreaFilter[] = practiceAreas.map(area => ({
        id: area.id,
        name: area.name,
        slug: area.slug,
        count: practiceAreaCounts.get(area.id) || 0
      }));

      return {
        totalAreas: practiceAreas.length,
        totalLawyers: uniqueLawyers.size,
        filters
      };
    } catch (error) {
      console.error('Error getting practice area stats:', error);
      return { totalAreas: 0, totalLawyers: 0, filters: [] };
    }
  },

  // Search lawyers by practice area using the optimized database function
  searchLawyersByPracticeArea: async (practiceAreaSlugs: string[] = [], limit: number = 20, offset: number = 0): Promise<any[]> => {
    try {
      console.log(`🔍 Searching lawyers by practice areas:`, practiceAreaSlugs);
      
      // Use the optimized RPC function for practice area filtering
      const { data, error } = await supabase
        .rpc('search_lawyers_with_practice_areas', {
          search_term: null,
          location_term: null,
          practice_area_slugs: practiceAreaSlugs?.length > 0 ? practiceAreaSlugs : null,
          sort_by: 'rating',
          limit_count: limit,
          offset_count: offset
        });

      if (error) {
        console.error('Error searching lawyers by practice area:', error);
        return [];
      }

      console.log(`🔍 Found ${data?.length || 0} lawyers for practice areas: ${practiceAreaSlugs?.join(', ') || 'all'}`);
      return data || [];

    } catch (error) {
      console.error('Error in searchLawyersByPracticeArea:', error);
      return [];
    }
  },

  // Generate slug from name
  generateSlug: (name: string): string => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  },

  // Convert slug to name (basic implementation)
  slugToName: (slug: string): string => {
    return slug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  },

  // Get practice areas for a specific lawyer
  getLawyerPracticeAreas: async (lawyerId?: string): Promise<Array<{id: string, name: string, slug: string}>> => {
    try {
      if (!lawyerId) return [];

      const { data: connections, error: connectionsError } = await supabase
        .from('lawyer_practice_areas')
        .select('practice_area_id')
        .eq('lawyer_id', lawyerId);

      if (connectionsError) throw connectionsError;

      if (!connections?.length) return [];

      const practiceAreaIds = connections.map(c => c.practice_area_id);

      const { data: practiceAreas, error: areasError } = await supabase
        .from('standardized_practice_areas')
        .select('id, name, slug')
        .in('id', practiceAreaIds)
        .eq('is_active', true);

      if (areasError) throw areasError;

      return (practiceAreas || []).map(area => ({
        id: area.id,
        name: area.name,
        slug: area.slug
      }));
    } catch (error) {
      console.error('Error getting lawyer practice areas:', error);
      return [];
    }
  }
};