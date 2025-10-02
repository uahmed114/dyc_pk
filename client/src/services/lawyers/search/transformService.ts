
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

interface RawLawyerData {
  id: string;
  display_name: string | null;
  location_display: string | null;
  city: string | null;
  state_code: string | null;
  years_experience: number | null;
  phone_number: string | null;
  email: string | null;
}

export const transformLawyersData = (
  lawyersData: RawLawyerData[], 
  practiceAreaMap: Map<string, string[]>
): LawyerProfile[] => {
  return lawyersData.map(lawyer => ({
    id: lawyer.id,
    name: lawyer.display_name || 'Unknown Lawyer',
    avatarUrl: undefined,
    rating: parseFloat((4.5 + (Math.random() * 0.5)).toFixed(1)),
    reviewCount: Math.floor(Math.random() * 50) + 5,
    practiceAreas: practiceAreaMap.get(lawyer.id) || ['General Practice'],
    location: lawyer.location_display || `${lawyer.city || ''}, ${lawyer.state_code || ''}`.replace(/^,\s*|,\s*$/g, '') || 'Location not specified',
    experience: lawyer.years_experience || Math.floor(Math.random() * 20) + 1,
    featured: false,
    phoneNumber: lawyer.phone_number || undefined,
    email: lawyer.email || undefined
  }));
};
