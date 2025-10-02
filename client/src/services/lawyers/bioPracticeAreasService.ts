import { supabase } from '@/integrations/supabase/client';
import { cleanPracticeAreaText } from './cleaningService/practiceAreaCleaner';

export interface BioPracticeArea {
  id: string;
  name: string;
  slug: string;
  count?: number;
}

export interface PracticeAreaExtractionResult {
  success: boolean;
  extractedCount: number;
  standardizedCount: number;
  connectionsCreated: number;
  error?: string;
}

// Generate slug from name
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export const bioPracticeAreasService = {
  // Extract practice areas from lawyers table
  extractPracticeAreas: async (): Promise<string[]> => {
    try {
      const { data: lawyers, error } = await supabase
        .from('lawyers')
        .select(`
          practice_areas_1, practice_areas_2, practice_areas_3, practice_areas_4, 
          practice_areas_5, practice_areas_6, practice_areas_7, practice_areas_8, 
          practice_areas_9, practice_areas_10, practice_areas_11, specialization
        `);

      if (error) throw error;

      const practiceAreasSet = new Set<string>();

      lawyers?.forEach(lawyer => {
        const fields = [
          lawyer.practice_areas_1, lawyer.practice_areas_2, lawyer.practice_areas_3,
          lawyer.practice_areas_4, lawyer.practice_areas_5, lawyer.practice_areas_6,
          lawyer.practice_areas_7, lawyer.practice_areas_8, lawyer.practice_areas_9,
          lawyer.practice_areas_10, lawyer.practice_areas_11, lawyer.specialization
        ];

        fields.forEach(field => {
          if (field && field.trim()) {
            const cleaned = cleanPracticeAreaText(field.trim());
            if (cleaned) {
              practiceAreasSet.add(cleaned.cleaned);
            }
          }
        });
      });

      return Array.from(practiceAreasSet);
    } catch (error) {
      console.error('Error extracting practice areas:', error);
      return [];
    }
  },

  // Standardize and connect practice areas
  standardizePracticeAreas: async (): Promise<PracticeAreaExtractionResult> => {
    try {
      // Step 1: Extract unique practice areas from lawyers
      const extractedAreas = await bioPracticeAreasService.extractPracticeAreas();
      
      // Step 2: Get existing practice areas
      const { data: existingAreas, error: fetchError } = await supabase
        .from('practice_areas')
        .select('id, name, slug');

      if (fetchError) throw fetchError;

      const existingAreasMap = new Map(
        existingAreas?.map(area => [area.name.toLowerCase(), area]) || []
      );

      // Step 3: Create missing practice areas
      const newAreasMap = new Map<string, {name: string, slug: string, description: string}>();
      
      extractedAreas.forEach(areaName => {
        if (!existingAreasMap.has(areaName.toLowerCase())) {
          const slug = generateSlug(areaName);
          // Use slug as key to avoid duplicates
          if (!newAreasMap.has(slug)) {
            newAreasMap.set(slug, {
              name: areaName,
              slug: slug,
              description: `${areaName} legal services`
            });
          }
        }
      });

      const newAreas = Array.from(newAreasMap.values());

      let createdAreas = 0;
      if (newAreas.length > 0) {
        // Use upsert to handle duplicate slugs
        const { data: insertedAreas, error: insertError } = await supabase
          .from('practice_areas')
          .upsert(newAreas, { 
            onConflict: 'slug',
            ignoreDuplicates: false 
          })
          .select('id, name, slug');

        if (insertError) throw insertError;
        createdAreas = insertedAreas?.length || 0;

        // Update existing areas map with new areas
        insertedAreas?.forEach(area => {
          existingAreasMap.set(area.name.toLowerCase(), area);
        });
      }

      // Step 4: Connect lawyers to practice areas
      const { data: lawyers, error: lawyersError } = await supabase
        .from('lawyers')
        .select(`
          name_label,
          practice_areas_1, practice_areas_2, practice_areas_3, practice_areas_4, 
          practice_areas_5, practice_areas_6, practice_areas_7, practice_areas_8, 
          practice_areas_9, practice_areas_10, practice_areas_11, specialization
        `);

      if (lawyersError) throw lawyersError;

      // Step 5: Get lawyer profiles to map name_label to profile id
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .eq('user_type', 'lawyer');

      if (profilesError) throw profilesError;

      const connections: Array<{lawyer_id: string, practice_area_id: string}> = [];

      lawyers?.forEach(lawyer => {
        // Find matching profile (this is a simplified mapping - in reality you'd need better matching)
        const profile = profiles?.find(p => 
          lawyer.name_label && 
          `${p.first_name} ${p.last_name}`.toLowerCase().includes(lawyer.name_label.toLowerCase().split(' ')[0])
        );

        if (!profile) return;

        const fields = [
          lawyer.practice_areas_1, lawyer.practice_areas_2, lawyer.practice_areas_3,
          lawyer.practice_areas_4, lawyer.practice_areas_5, lawyer.practice_areas_6,
          lawyer.practice_areas_7, lawyer.practice_areas_8, lawyer.practice_areas_9,
          lawyer.practice_areas_10, lawyer.practice_areas_11, lawyer.specialization
        ];

        fields.forEach(field => {
          if (field && field.trim()) {
            const cleaned = cleanPracticeAreaText(field.trim());
            if (cleaned) {
              const practiceArea = existingAreasMap.get(cleaned.cleaned.toLowerCase());
              if (practiceArea && !connections.some(c => 
                c.lawyer_id === profile.id && c.practice_area_id === practiceArea.id
              )) {
                connections.push({
                  lawyer_id: profile.id,
                  practice_area_id: practiceArea.id
                });
              }
            }
          }
        });
      });

      // Insert connections
      let connectionsCreated = 0;
      if (connections.length > 0) {
        const { error: connectionsError } = await supabase
          .from('lawyer_practice_areas')
          .insert(connections);

        if (connectionsError) {
          console.error('Error creating connections:', connectionsError);
        } else {
          connectionsCreated = connections.length;
        }
      }

      return {
        success: true,
        extractedCount: extractedAreas.length,
        standardizedCount: createdAreas,
        connectionsCreated
      };

    } catch (error) {
      console.error('Error standardizing practice areas:', error);
      return {
        success: false,
        extractedCount: 0,
        standardizedCount: 0,
        connectionsCreated: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  // Get practice areas for specific lawyers
  getPracticeAreasForLawyers: async (lawyerIds: string[]): Promise<Array<{lawyerId: string, practiceAreas: BioPracticeArea[]}>> => {
    try {
      const { data: connections, error: connectionsError } = await supabase
        .from('lawyer_practice_areas')
        .select('lawyer_id, practice_area_id')
        .in('lawyer_id', lawyerIds);

      if (connectionsError) throw connectionsError;

      if (!connections?.length) {
        return lawyerIds.map(id => ({ lawyerId: id, practiceAreas: [] }));
      }

      const practiceAreaIds = [...new Set(connections.map(c => c.practice_area_id))];
      
      const { data: practiceAreas, error: areasError } = await supabase
        .from('practice_areas')
        .select('id, name, slug')
        .in('id', practiceAreaIds);

      if (areasError) throw areasError;

      const areasMap = new Map(
        (practiceAreas || []).map(area => [area.id, {
          id: area.id,
          name: area.name,
          slug: area.slug
        }])
      );

      const result: Array<{lawyerId: string, practiceAreas: BioPracticeArea[]}> = [];
      const lawyerAreasMap = new Map<string, BioPracticeArea[]>();

      connections.forEach(conn => {
        if (!lawyerAreasMap.has(conn.lawyer_id)) {
          lawyerAreasMap.set(conn.lawyer_id, []);
        }
        
        const area = areasMap.get(conn.practice_area_id);
        if (area) {
          lawyerAreasMap.get(conn.lawyer_id)?.push(area);
        }
      });

      lawyerIds.forEach(lawyerId => {
        result.push({
          lawyerId,
          practiceAreas: lawyerAreasMap.get(lawyerId) || []
        });
      });

      return result;
    } catch (error) {
      console.error('Error getting practice areas for lawyers:', error);
      return lawyerIds.map(id => ({ lawyerId: id, practiceAreas: [] }));
    }
  },

  // Fetch bio extracted practice areas with counts
  fetchBioExtractedPracticeAreas: async (): Promise<Array<{name: string, count: number}>> => {
    try {
      const { data: lawyers, error } = await supabase
        .from('lawyers')
        .select(`
          practice_areas_1, practice_areas_2, practice_areas_3, practice_areas_4, 
          practice_areas_5, practice_areas_6, practice_areas_7, practice_areas_8, 
          practice_areas_9, practice_areas_10, practice_areas_11, specialization
        `);

      if (error) throw error;

      const practiceAreaCounts = new Map<string, number>();

      lawyers?.forEach(lawyer => {
        const fields = [
          lawyer.practice_areas_1, lawyer.practice_areas_2, lawyer.practice_areas_3,
          lawyer.practice_areas_4, lawyer.practice_areas_5, lawyer.practice_areas_6,
          lawyer.practice_areas_7, lawyer.practice_areas_8, lawyer.practice_areas_9,
          lawyer.practice_areas_10, lawyer.practice_areas_11, lawyer.specialization
        ];

        fields.forEach(field => {
          if (field && field.trim()) {
            const cleaned = cleanPracticeAreaText(field.trim());
            if (cleaned) {
              const current = practiceAreaCounts.get(cleaned.cleaned) || 0;
              practiceAreaCounts.set(cleaned.cleaned, current + 1);
            }
          }
        });
      });

      return Array.from(practiceAreaCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
    } catch (error) {
      console.error('Error fetching bio extracted practice areas:', error);
      return [];
    }
  }
};