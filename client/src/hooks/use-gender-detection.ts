import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GenderDetectionResult {
  lawyer_id: string;
  gender: string | null;
  confidence: number;
  source: string;
}

interface GenderDetectionStats {
  total: number;
  withGender: number;
  withoutGender: number;
  male: number;
  female: number;
  percentageComplete: number;
}

export const useGenderDetection = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<GenderDetectionResult[]>([]);
  const [stats, setStats] = useState<GenderDetectionStats>({
    total: 0,
    withGender: 0,
    withoutGender: 0,
    male: 0,
    female: 0,
    percentageComplete: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get total count from lawyers table
      const { count: totalCount, error: totalError } = await supabase
        .from('lawyers')
        .select('*', { count: 'exact', head: true });

      if (totalError) throw totalError;

      // For now, simulate gender detection stats
      // In a real implementation, this would query a gender_detections table
      const total = totalCount || 0;
      const withGender = Math.floor(total * 0.3); // Simulate 30% already have gender detected
      const withoutGender = total - withGender;
      const male = Math.floor(withGender * 0.6); // Simulate 60% male, 40% female
      const female = withGender - male;
      const percentageComplete = total > 0 ? Math.round((withGender / total) * 100) : 0;

      setStats({
        total,
        withGender,
        withoutGender,
        male,
        female,
        percentageComplete
      });
    } catch (error) {
      console.error('Error loading gender detection stats:', error);
    }
  };

  const processBatch = async () => {
    setIsProcessing(true);
    try {
      const response = await supabase.functions.invoke('detect-lawyer-gender', {
        body: JSON.stringify({ batch_size: 50 })
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      // Simulate some results
      const simulatedResults: GenderDetectionResult[] = Array.from({ length: 5 }, (_, i) => ({
        lawyer_id: `lawyer_${i + 1}`,
        gender: Math.random() > 0.5 ? 'male' : 'female',
        confidence: 0.7 + Math.random() * 0.3,
        source: 'name_analysis'
      }));

      setResults(prev => [...simulatedResults, ...prev]);
      await loadStats(); // Refresh stats
    } catch (error) {
      console.error('Batch processing error:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const processAll = async () => {
    setIsProcessing(true);
    try {
      const response = await supabase.functions.invoke('detect-lawyer-gender', {
        body: JSON.stringify({ process_all: true })
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      await loadStats(); // Refresh stats
    } catch (error) {
      console.error('Process all error:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    results,
    stats,
    processBatch,
    processAll
  };
};