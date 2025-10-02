import { useState, useEffect } from 'react';
import { getLawyerById } from '@/services/lawyers/lawyersTableService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';
import type { RawLawyerData } from '@/services/lawyers/lawyersTableService';

export const useLawyerFromTable = (lawyerId: string | undefined) => {
  const [lawyer, setLawyer] = useState<LawyerProfile | null>(null);
  const [rawData, setRawData] = useState<RawLawyerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lawyerId) {
      setLoading(false);
      return;
    }

    const fetchLawyer = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // First get the raw data from Supabase
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseClient = createClient(
          "https://axpbbxvwadlddxpcrlvz.supabase.co",
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4cGJieHZ3YWRsZGR4cGNybHZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMTY4NzMsImV4cCI6MjA3MTU5Mjg3M30.SCoe8JC4OWwllIzH-IAV1iCjv_DugF-zue6mUeGciVM"
        );
        
        // Decode the URL parameter to handle encoded lawyer IDs
        const decodedLawyerId = decodeURIComponent(lawyerId);
        console.log('🔍 Looking for lawyer with name_label:', decodedLawyerId);
        console.log('🔍 Original lawyerId param:', lawyerId);
        
        const { data: rawData, error: rawError } = await supabaseClient
          .from('lawyers')
          .select('*')
          .eq('name_label', decodedLawyerId)
          .maybeSingle(); // Use maybeSingle instead of single to avoid throwing on no results

        if (rawError || !rawData) {
          console.log('❌ Lawyer not found:', rawError?.message || 'No data returned');
          console.log('❌ Attempted lookup for:', decodedLawyerId);
          setError(`Lawyer not found: ${decodedLawyerId}`);
          return;
        }

        // Transform the data
        const { transformSingleLawyer } = await import('@/services/lawyers/lawyersTableService');
        const lawyerData = transformSingleLawyer(rawData);
        
        setLawyer(lawyerData);
        setRawData(rawData);
      } catch (err) {
        console.error('Error fetching lawyer:', err);
        setError('Failed to load lawyer profile');
      } finally {
        setLoading(false);
      }
    };

    fetchLawyer();
  }, [lawyerId]);

  return {
    lawyer,
    rawData,
    loading,
    error
  };
};