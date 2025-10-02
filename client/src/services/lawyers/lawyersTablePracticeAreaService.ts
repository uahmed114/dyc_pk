import { supabase } from '@/integrations/supabase/client';
import { cleanPracticeAreaText } from './cleaningService/practiceAreaCleaner';

export interface LawyerPracticeAreaExtraction {
  lawyer_name_label: string;
  practice_area_name: string;
  confidence_score: number;
  extraction_source: string;
}

export interface ExtractionResult {
  processed: number;
  connected: number;
  errors: string[];
  practice_areas_created: number;
}

// Extract practice areas from lawyers table and create connections
export const extractAndConnectLawyersPracticeAreas = async (): Promise<ExtractionResult> => {
  const result: ExtractionResult = {
    processed: 0,
    connected: 0,
    errors: [],
    practice_areas_created: 0
  };

  try {
    // Check if user has admin role first
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      result.errors.push('User not authenticated');
      return result;
    }

    // Verify admin role
    const { data: roleData, error: roleError } = await supabase
      .rpc('get_current_user_role');
    
    console.log('Current user role:', roleData, 'Error:', roleError);
    
    if (roleError || roleData !== 'admin') {
      result.errors.push(`Admin privileges required. Current role: ${roleData}`);
      return result;
    }
    // Fetch all lawyers from the lawyers table (no rowid, using name_label as key)
    const { data: lawyers, error: lawyersError } = await supabase
      .from('lawyers')
      .select('name_label, name, "practice_areas_1", "practice_areas_2", "practice_areas_3", "practice_areas_4", "practice_areas_5", "practice_areas_6", "practice_areas_7", "practice_areas_8", "practice_areas_9", "practice_areas_10", "practice_areas_11", professional_statement, specialization')
      .limit(1000); // Process in batches

    if (lawyersError) {
      result.errors.push(`Error fetching lawyers: ${lawyersError.message}`);
      return result;
    }

    if (!lawyers || lawyers.length === 0) {
      result.errors.push('No lawyers found in database');
      return result;
    }

    console.log(`Processing ${lawyers.length} lawyers for practice area extraction`);

    // Fetch existing practice areas for mapping
    const { data: existingPracticeAreas, error: practiceAreasError } = await supabase
      .from('practice_areas')
      .select('id, name, slug');

    if (practiceAreasError) {
      result.errors.push(`Error fetching practice areas: ${practiceAreasError.message}`);
      return result;
    }

    const practiceAreaMap = new Map<string, string>();
    existingPracticeAreas?.forEach(pa => {
      practiceAreaMap.set(pa.name.toLowerCase(), pa.id);
      practiceAreaMap.set(pa.slug.toLowerCase(), pa.id);
    });

    const connectionsToInsert: LawyerPracticeAreaExtraction[] = [];
    const newPracticeAreas = new Set<string>();

    // Process each lawyer
    for (const lawyer of lawyers) {
      result.processed++;
      
      // Collect all practice area fields
      const practiceAreaFields = [
        lawyer.practice_areas_1,
        lawyer.practice_areas_2,
        lawyer.practice_areas_3,
        lawyer.practice_areas_4,
        lawyer.practice_areas_5,
        lawyer.practice_areas_6,
        lawyer.practice_areas_7,
        lawyer.practice_areas_8,
        lawyer.practice_areas_9,
        lawyer.practice_areas_10,
        lawyer.practice_areas_11,
        lawyer.professional_statement,
        lawyer.specialization
      ].filter(Boolean);

      const extractedAreas = new Set<string>();

      // Extract and clean practice areas
      for (const field of practiceAreaFields) {
        if (!field || typeof field !== 'string') continue;

        // Split on common delimiters
        const areas = field.split(/[,;|&\n]/);
        
        for (const area of areas) {
          const cleaned = cleanPracticeAreaText(area.trim());
          if (cleaned && cleaned.confidence >= 0.6) {
            extractedAreas.add(cleaned.cleaned);
          }
        }
      }

      // For each extracted area, find or create practice area and connection
      for (const areaName of extractedAreas) {
        let practiceAreaId = practiceAreaMap.get(areaName.toLowerCase());
        
        if (!practiceAreaId) {
          // Mark for creation
          newPracticeAreas.add(areaName);
          continue;
        }

        connectionsToInsert.push({
          lawyer_name_label: lawyer.name_label,
          practice_area_name: areaName,
          confidence_score: 0.8,
          extraction_source: 'bio_fields'
        });
      }
    }

    // Create new practice areas if needed
    if (newPracticeAreas.size > 0) {
      const newAreasToInsert = Array.from(newPracticeAreas).map(name => ({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        description: `Legal services in ${name.toLowerCase()}`
      }));

      const { data: createdAreas, error: createError } = await supabase
        .from('practice_areas')
        .insert(newAreasToInsert)
        .select('id, name');

      if (createError) {
        result.errors.push(`Error creating practice areas: ${createError.message}`);
      } else {
        result.practice_areas_created = createdAreas?.length || 0;
        
        // Update the map with new practice areas
        createdAreas?.forEach(pa => {
          practiceAreaMap.set(pa.name.toLowerCase(), pa.id);
        });
      }
    }

    // Now create connections with actual practice area IDs
    const finalConnections = connectionsToInsert
      .map(conn => {
        const practiceAreaId = practiceAreaMap.get(conn.practice_area_name.toLowerCase());
        if (!practiceAreaId) return null;
        
        return {
          lawyer_name_label: conn.lawyer_name_label,
          practice_area_id: practiceAreaId,
          confidence_score: conn.confidence_score,
          extraction_source: conn.extraction_source
        };
      })
      .filter(Boolean);

    // Insert connections in batches
    console.log(`Attempting to insert ${finalConnections.length} connections`);
    const batchSize = 100;
    for (let i = 0; i < finalConnections.length; i += batchSize) {
      const batch = finalConnections.slice(i, i + batchSize);
      console.log(`Inserting batch ${i / batchSize + 1} with ${batch.length} connections`);
      
      const { data, error: insertError } = await supabase
        .from('lawyers_practice_areas')
        .insert(batch)
        .select();

      if (insertError) {
        console.error(`Batch insert error:`, insertError);
        result.errors.push(`Error inserting batch ${i / batchSize + 1}: ${insertError.message}`);
      } else {
        console.log(`Successfully inserted ${data?.length || 0} connections`);
        result.connected += data?.length || 0;
      }
    }

    console.log(`Extraction complete: ${result.processed} lawyers processed, ${result.connected} connections created, ${result.practice_areas_created} new practice areas`);
    
    return result;

  } catch (error) {
    result.errors.push(`Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return result;
  }
};

// Get lawyers with their practice areas from the new connection table
export const getLawyersWithPracticeAreas = async (params: {
  practiceAreaSlugs?: string[];
  limit?: number;
  offset?: number;
}) => {
  try {
    let query = supabase
      .from('lawyers')
      .select(`
        name_label,
        name,
        city,
        firm,
        experience,
        education,
        phones_1,
        profile_url,
        professional_statement,
        lawyers_practice_areas!inner(
          practice_areas(
            id,
            name,
            slug
          )
        )
      `);

    // Filter by practice areas if specified
    if (params.practiceAreaSlugs && params.practiceAreaSlugs.length > 0) {
      query = query.in('lawyers_practice_areas.practice_areas.slug', params.practiceAreaSlugs);
    }

    if (params.limit) {
      query = query.limit(params.limit);
    }

    if (params.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 20) - 1);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching lawyers with practice areas:', error);
      return { lawyers: [], error: error.message };
    }

    return { lawyers: data || [], error: null };
  } catch (error) {
    console.error('Unexpected error in getLawyersWithPracticeAreas:', error);
    return { 
      lawyers: [], 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};

// Get practice area statistics with lawyer counts
export const getPracticeAreaStats = async () => {
  try {
    // Since this service is disabled, return empty stats
    console.warn('lawyersTablePracticeAreaService.getPracticeAreaStats is disabled for refactoring');
    return { stats: [], error: null };
  } catch (error) {
    console.error('Unexpected error in getPracticeAreaStats:', error);
    return { 
      stats: [], 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};