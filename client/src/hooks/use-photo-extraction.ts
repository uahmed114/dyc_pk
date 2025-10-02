import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PhotoExtractionResult {
  success: boolean;
  lawyer_v2_id: string;
  source: string;
  photo_url?: string;
  error?: string;
}

export const usePhotoExtraction = () => {
  const [isExtracting, setIsExtracting] = useState(false);
  const [results, setResults] = useState<PhotoExtractionResult[]>([]);

  const extractPhoto = async (
    lawyerV2Id: string, 
    sourceUrl: string, 
    sourceType: 'justia' | 'social_media'
  ): Promise<PhotoExtractionResult> => {
    setIsExtracting(true);
    try {
      // Simulate photo extraction (replace with actual edge function call)
      const response = await supabase.functions.invoke('extract-lawyer-photos', {
        body: JSON.stringify({
          lawyer_v2_id: lawyerV2Id,
          source_url: sourceUrl,
          source_type: sourceType
        })
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const result: PhotoExtractionResult = {
        success: true,
        lawyer_v2_id: lawyerV2Id,
        source: sourceType,
        photo_url: response.data?.photo_url
      };

      setResults(prev => [result, ...prev]);
      return result;
    } catch (error) {
      const result: PhotoExtractionResult = {
        success: false,
        lawyer_v2_id: lawyerV2Id,
        source: sourceType,
        error: (error as Error).message
      };

      setResults(prev => [result, ...prev]);
      return result;
    } finally {
      setIsExtracting(false);
    }
  };

  const triggerBatch = async (): Promise<{ success: boolean; error?: string }> => {
    setIsExtracting(true);
    try {
      const response = await supabase.functions.invoke('batch-extract-lawyer-photos', {
        body: JSON.stringify({})
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    } finally {
      setIsExtracting(false);
    }
  };

  return {
    isExtracting,
    results,
    extractPhoto,
    triggerBatch
  };
};