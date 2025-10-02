import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface StateUploadProgress {
  id: string;
  state_code: string;
  total_records: number;
  processed_records: number;
  successful_inserts: number;
  duplicate_merges: number;
  errors: number;
  practice_areas_mapped: number;
  practice_areas_created: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  error_message?: string;
}

export const useUploadProgress = () => {
  const [uploads, setUploads] = useState<StateUploadProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUploads = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('state_upload_tracking' as any)
        .select('*')
        .order('started_at', { ascending: false });

      if (error) {
        throw error;
      }

      setUploads((data as unknown as StateUploadProgress[]) || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching upload progress:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch upload progress');
    } finally {
      setIsLoading(false);
    }
  };

  const getUploadById = (id: string) => {
    return uploads.find(upload => upload.id === id);
  };

  const getUploadByState = (stateCode: string) => {
    return uploads.find(upload => upload.state_code === stateCode);
  };

  const getActiveUploads = () => {
    return uploads.filter(upload => upload.status === 'processing');
  };

  const getCompletedUploads = () => {
    return uploads.filter(upload => upload.status === 'completed');
  };

  const getFailedUploads = () => {
    return uploads.filter(upload => upload.status === 'failed');
  };

  const getTotalStats = () => {
    return uploads.reduce((acc, upload) => ({
      totalStates: acc.totalStates + 1,
      totalRecords: acc.totalRecords + upload.total_records,
      processedRecords: acc.processedRecords + upload.processed_records,
      successfulInserts: acc.successfulInserts + upload.successful_inserts,
      duplicateMerges: acc.duplicateMerges + upload.duplicate_merges,
      errors: acc.errors + upload.errors,
      practiceAreasMapped: acc.practiceAreasMapped + upload.practice_areas_mapped,
      practiceAreasCreated: acc.practiceAreasCreated + upload.practice_areas_created
    }), {
      totalStates: 0,
      totalRecords: 0,
      processedRecords: 0,
      successfulInserts: 0,
      duplicateMerges: 0,
      errors: 0,
      practiceAreasMapped: 0,
      practiceAreasCreated: 0
    });
  };

  useEffect(() => {
    fetchUploads();

    // Set up real-time subscription
    const subscription = supabase
      .channel('upload_progress_hook')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'state_upload_tracking' },
        () => {
          fetchUploads();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    uploads,
    isLoading,
    error,
    fetchUploads,
    getUploadById,
    getUploadByState,
    getActiveUploads,
    getCompletedUploads,
    getFailedUploads,
    getTotalStats
  };
};