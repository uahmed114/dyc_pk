
import { extractLawyerBioData, type BioExtractionRequest } from './bioExtractionService';

// Batch extract bio data for multiple lawyers - enhanced for multi-platform
export const batchExtractBioData = async (lawyers: Array<{
  id: string;
  source_url?: string;
  justia?: string;
  linkedin?: string;
  avvo?: string;
  facebook?: string;
  twitter?: string;
}>) => {
  console.log('🚀 batchExtractBioData called with', lawyers.length, 'lawyers');
  const results = [];
  const batchSize = 3; // Reduced batch size for multi-platform processing

  for (let i = 0; i < lawyers.length; i += batchSize) {
    const batch = lawyers.slice(i, i + batchSize);
    console.log(`📦 Processing batch ${Math.floor(i/batchSize) + 1}, lawyers ${i+1}-${Math.min(i+batchSize, lawyers.length)}`);
    
    const batchPromises = batch.map(async (lawyer) => {
      console.log('⚖️ Processing lawyer:', lawyer.id);
      const extractionRequests: BioExtractionRequest[] = [];
      
      // Enhanced platform prioritization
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
          extractionRequests.push({
            lawyer_v2_id: lawyer.id,
            source_url: platform.url,
            source_type: platform.type
          });
        }
      });

      console.log(`📋 Found ${extractionRequests.length} sources for lawyer ${lawyer.id}`);

      // Process each source for this lawyer
      const lawyerResults = [];
      for (const request of extractionRequests) {
        console.log(`🔍 Extracting from ${request.source_type} for lawyer ${lawyer.id}`);
        try {
          const result = await extractLawyerBioData(request);
          lawyerResults.push({
            lawyer_id: lawyer.id,
            source_type: request.source_type,
            success: result.success,
            data: result.extracted_data || null,
            error: null
          });
          console.log(`✅ Successfully extracted from ${request.source_type} for lawyer ${lawyer.id}`);
          
          // Rate limiting between requests
          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (error) {
          console.error(`❌ Failed to extract from ${request.source_type} for lawyer ${lawyer.id}:`, error);
          lawyerResults.push({
            lawyer_id: lawyer.id,
            source_type: request.source_type,
            success: false,
            data: null,
            error: error.message
          });
        }
      }
      
      return lawyerResults;
    });

    const batchResults = await Promise.allSettled(batchPromises);
    
    batchResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(...result.value);
      } else {
        console.error(`❌ Batch processing failed for lawyer ${batch[index].id}:`, result.reason);
        results.push({
          lawyer_id: batch[index].id,
          source_type: 'unknown',
          success: false,
          data: null,
          error: result.reason
        });
      }
    });

    // Longer delay between batches for multi-platform processing
    if (i + batchSize < lawyers.length) {
      console.log('⏳ Waiting 2 seconds before next batch...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.log('🏁 Multi-platform batch extraction completed. Total results:', results.length);
  return results;
};
