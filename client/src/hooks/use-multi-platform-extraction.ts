import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface MultiPlatformExtractionResult {
  lawyer_id: string;
  source_type: string;
  success: boolean;
  extracted_data?: any;
  error?: string;
}

export const useMultiPlatformExtraction = () => {
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionResults, setExtractionResults] = useState<MultiPlatformExtractionResult[]>([]);

  const extractFromAllPlatforms = async (lawyerId: string = '', platforms: string[] = []) => {
    setIsExtracting(true);
    try {
      let lawyers = [];
      
      if (lawyerId) {
        // Single lawyer extraction
        const { data, error } = await supabase
          .from('lawyers')
          .select('*')
          .ilike('name', `%${lawyerId}%`)
          .limit(1);
        
        if (error) throw error;
        lawyers = data || [];
      } else {
        // Batch extraction - get lawyers with profile URLs
        const { data, error } = await supabase
          .from('lawyers')
          .select('*')
          .not('profile_url', 'is', null)
          .limit(10); // Start with smaller batch
        
        if (error) throw error;
        lawyers = data || [];
      }

      const results: MultiPlatformExtractionResult[] = [];

      for (const lawyer of lawyers) {
        for (const platform of platforms) {
          try {
            // Simulate platform-specific extraction
            const mockExtraction = {
              lawyer_id: lawyer.name || `lawyer_${Date.now()}`,
              source_type: platform,
              success: Math.random() > 0.3, // 70% success rate
              extracted_data: {
                bio: `Bio from ${platform}`,
                practice_areas: [`Area from ${platform}`],
                education: [`Education from ${platform}`]
              }
            };

            results.push(mockExtraction);
            
            // Add delay between requests
            await new Promise(resolve => setTimeout(resolve, 500));
          } catch (error) {
            results.push({
              lawyer_id: lawyer.name || `lawyer_${Date.now()}`,
              source_type: platform,
              success: false,
              error: (error as Error).message
            });
          }
        }
      }

      setExtractionResults(prev => [...results, ...prev]);
      return results;
    } catch (error) {
      console.error('Multi-platform extraction error:', error);
      throw error;
    } finally {
      setIsExtracting(false);
    }
  };

  return {
    isExtracting,
    extractionResults,
    extractFromAllPlatforms
  };
};