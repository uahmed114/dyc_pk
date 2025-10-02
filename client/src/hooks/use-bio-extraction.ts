import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { extractLawyerBioData } from '@/services/lawyers/bioExtractionService';
import { batchExtractBioData } from '@/services/lawyers/bioBatchService';

interface BioExtractionResult {
  lawyer_id: string;
  source_type: string;
  success: boolean;
  data?: any;
  error?: string;
}

interface BioExtractionStats {
  total: number;
  extracted: number;
  remaining: number;
  percentage: number;
}

export const useBioExtraction = () => {
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [extractionResults, setExtractionResults] = useState<BioExtractionResult[]>([]);
  const [stats, setStats] = useState<BioExtractionStats>({
    total: 0,
    extracted: 0,
    remaining: 0,
    percentage: 0
  });

  useEffect(() => {
    loadLawyers();
    loadStats();
  }, []);

  const loadLawyers = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .limit(100);

      if (error) throw error;
      setLawyers(data || []);
    } catch (error) {
      console.error('Error loading lawyers:', error);
    }
  };

  const loadStats = async () => {
    try {
      // Get total count from lawyers table
      const { count: totalCount, error: totalError } = await supabase
        .from('lawyers')
        .select('*', { count: 'exact', head: true });

      if (totalError) throw totalError;

      // Calculate stats (for now, assuming no extractions exist yet)
      const total = totalCount || 0;
      const extracted = 0; // This would come from a bio_extractions table when implemented
      const remaining = total - extracted;
      const percentage = total > 0 ? Math.round((extracted / total) * 100) : 0;

      setStats({
        total,
        extracted,
        remaining,
        percentage
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleExtractBio = async (lawyerId: string, sourceUrl: string, sourceType: string) => {
    setIsLoading(true);
    try {
      const result = await extractLawyerBioData({
        lawyer_v2_id: lawyerId,
        source_url: sourceUrl,
        source_type: sourceType
      });

      const extractionResult: BioExtractionResult = {
        lawyer_id: lawyerId,
        source_type: sourceType,
        success: true,
        data: result
      };

      setExtractionResults(prev => [extractionResult, ...prev]);
      await loadStats(); // Refresh stats
    } catch (error) {
      const extractionResult: BioExtractionResult = {
        lawyer_id: lawyerId,
        source_type: sourceType,
        success: false,
        error: (error as Error).message
      };

      setExtractionResults(prev => [extractionResult, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBatchExtract = async () => {
    setIsLoading(true);
    try {
      // Get lawyers with profile URLs for batch extraction
      const { data: lawyersData, error } = await supabase
        .from('lawyers')
        .select('*')
        .not('profile_url', 'is', null)
        .limit(50); // Start with a smaller batch

      if (error) throw error;

      if (lawyersData && lawyersData.length > 0) {
        const results = await batchExtractBioData(
          lawyersData.map(lawyer => ({
            id: lawyer.name || `lawyer_${Date.now()}`,
            source_url: lawyer.profile_url
          }))
        );

        setExtractionResults(prev => [...results, ...prev]);
        await loadStats(); // Refresh stats
      }
    } catch (error) {
      console.error('Batch extraction error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    lawyers,
    isLoading,
    extractionResults,
    handleExtractBio,
    handleBatchExtract,
    stats
  };
};