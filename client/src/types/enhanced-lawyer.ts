
import type { LawyerProfile } from '@/components/lawyers/lawyer-card';

export interface EnhancedLawyerProfile extends LawyerProfile {
  bioConfidence?: number;
  specializations?: string[];
  firmInfo?: any;
  relevanceScore?: number;
}
