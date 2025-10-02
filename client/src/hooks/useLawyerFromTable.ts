import { useState, useEffect } from 'react';
import { getLawyerById } from '@/services/lawyers/lawyersTableService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';
import type { RawLawyerData } from '@/services/lawyers/lawyersTableService';
import { supabase } from '@/integrations/supabase/client';

// Check if a string is a valid UUID
const isUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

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
        
        const decodedLawyerId = decodeURIComponent(lawyerId);
        
        // Check if this is a UUID (authenticated lawyer from profiles table)
        if (isUUID(decodedLawyerId)) {
          // Fetch from profiles table
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', decodedLawyerId)
            .eq('user_type', 'lawyer')
            .maybeSingle();

          if (profileError || !profileData) {
            setError(`Lawyer profile not found: ${decodedLawyerId}`);
            return;
          }

          // Transform profile data to LawyerProfile format
          const transformedLawyer: LawyerProfile = {
            id: profileData.id,
            name: `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim(),
            avatarUrl: profileData.profile_image_url || undefined,
            rating: profileData.rating || 4.5,
            reviewCount: 0,
            practiceAreas: ['General Practice'], // TODO: Fetch from practice areas table
            location: `${profileData.office_city || ''}, ${profileData.office_state || ''}`.trim(),
            experience: profileData.years_experience || null,
            featured: false,
            businessName: profileData.firm_name || undefined,
            phoneNumber: profileData.phone || undefined,
            email: undefined // Don't expose email publicly
          };

          // Create raw data in lawyers table format for compatibility
          const rawDataCompat: RawLawyerData = {
            name: transformedLawyer.name,
            name_label: decodedLawyerId,
            firm: profileData.firm_name || '',
            city: profileData.office_city || '',
            state: profileData.office_state || '',
            specialization: 'General Practice',
            experience: `${profileData.years_experience || 0} years`,
            education: '',
            languages: '',
            bar_council: profileData.bar_number || '',
            practice_courts: '',
            snippet: profileData.bio || '',
            profile_url: `/lawyers/${decodedLawyerId}`,
            phones_1: profileData.phone || '',
            phones_2: '',
            phones_3: '',
            phones_4: '',
            phones_5: '',
            phones_6: '',
            phones_7: '',
            phones_8: '',
            practice_areas_1: 'General Practice',
            practice_areas_2: '',
            practice_areas_3: '',
            practice_areas_4: '',
            practice_areas_5: '',
            practice_areas_6: '',
            practice_areas_7: '',
            practice_areas_8: '',
            practice_areas_9: '',
            practice_areas_10: '',
            practice_areas_11: ''
          };

          setLawyer(transformedLawyer);
          setRawData(rawDataCompat);
        } else {
          // Fetch from lawyers directory table (original behavior)
          const { data: rawData, error: rawError } = await supabase
            .from('lawyers')
            .select('*')
            .eq('name_label', decodedLawyerId)
            .maybeSingle();

          if (rawError || !rawData) {
            setError(`Lawyer not found: ${decodedLawyerId}`);
            return;
          }

          // Transform the data
          const { transformSingleLawyer } = await import('@/services/lawyers/lawyersTableService');
          const lawyerData = transformSingleLawyer(rawData as any);
          
          setLawyer(lawyerData);
          setRawData(rawData as any);
        }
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