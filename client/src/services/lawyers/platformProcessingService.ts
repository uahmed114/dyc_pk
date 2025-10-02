
import { extractLawyerBioData, type BioExtractionRequest } from '@/services/lawyers/lawyerBioService';

export interface LawyerWithPlatforms {
  id: string;
  source_url?: string;
  justia?: string;
  linkedin?: string;
  avvo?: string;
  facebook?: string;
  twitter?: string;
}

export interface ExtractionResult {
  lawyer_id: string;
  source_type: string;
  success: boolean;
  data: any;
  error: string | null;
  skipped?: boolean;
}

export const processLawyerPlatforms = async (
  lawyer: LawyerWithPlatforms,
  existingExtractions: Set<string>
): Promise<ExtractionResult[]> => {
  console.log(`👤 Processing lawyer: ${lawyer.id}`);
  
  // Define extraction requests with priority order
  const extractionRequests: BioExtractionRequest[] = [];
  
  // High-priority platforms first (typically yield better data)
  const platforms = [
    { url: lawyer.source_url, type: 'source_url' },
    { url: lawyer.justia, type: 'justia' },
    { url: lawyer.linkedin, type: 'linkedin' },
    { url: lawyer.avvo, type: 'avvo' },
    { url: lawyer.facebook, type: 'facebook' },
    { url: lawyer.twitter, type: 'twitter' }
  ];
  
  platforms.forEach(platform => {
    if (platform.url) {
      const key = `${lawyer.id}-${platform.type}`;
      if (!existingExtractions.has(key)) {
        extractionRequests.push({
          lawyer_v2_id: lawyer.id,
          source_url: platform.url,
          source_type: platform.type
        });
      } else {
        console.log(`⏭️ Skipping existing extraction: ${platform.type} for lawyer ${lawyer.id}`);
      }
    }
  });

  if (extractionRequests.length === 0) {
    console.log(`✅ All platforms already processed for lawyer ${lawyer.id}`);
    return [{
      lawyer_id: lawyer.id,
      source_type: 'all',
      success: true,
      data: null,
      error: null,
      skipped: true
    }];
  }

  console.log(`📋 Processing ${extractionRequests.length} new platforms for lawyer ${lawyer.id}`);

  // Process platforms concurrently for this lawyer
  const platformPromises = extractionRequests.map(async (request) => {
    console.log(`🔍 Extracting from ${request.source_type} for lawyer ${lawyer.id}`);
    try {
      const result = await extractLawyerBioData(request);
      console.log(`✅ Successfully extracted from ${request.source_type} for lawyer ${lawyer.id}`);
      
      return {
        lawyer_id: lawyer.id,
        source_type: request.source_type,
        success: result.success,
        data: result.extracted_data || null,
        error: null,
        skipped: false
      };
    } catch (error) {
      console.error(`❌ Failed to extract from ${request.source_type} for lawyer ${lawyer.id}:`, error);
      return {
        lawyer_id: lawyer.id,
        source_type: request.source_type,
        success: false,
        data: null,
        error: error.message,
        skipped: false
      };
    }
  });

  // Wait for all platforms to complete with reduced delays
  const results = await Promise.allSettled(platformPromises);
  const lawyerResults = results.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value;
    } else {
      return {
        lawyer_id: lawyer.id,
        source_type: extractionRequests[index].source_type,
        success: false,
        data: null,
        error: result.reason,
        skipped: false
      };
    }
  });

  // Small delay to avoid overwhelming servers (reduced from 1000ms)
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return lawyerResults;
};
