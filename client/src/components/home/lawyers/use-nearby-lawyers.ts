
import { useState } from 'react';
import { searchLawyersTable } from '@/services/lawyers/lawyersTableService';
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

interface Coordinates {
  latitude: number;
  longitude: number;
}

export const useNearbyLawyers = () => {
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getLocation = (): Promise<Coordinates> => {
    return new Promise((resolve) => {
      // Default to San Francisco coordinates immediately
      resolve({ latitude: 37.7749, longitude: -122.4194 });
    });
  };

  const fetchNearbyLawyers = async (coords: Coordinates) => {
    try {
      console.log('🏠 Homepage: Fetching lawyers from lawyers table...');
      // Use lawyers table directly for homepage display
      const { data: lawyersData } = await searchLawyersTable({ limit: 6 });
      
      console.log('🏠 Homepage: Received lawyers:', lawyersData.length);
      setLawyers(lawyersData);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      setLawyers([]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    lawyers,
    isLoading,
    getLocation,
    fetchNearbyLawyers
  };
};
