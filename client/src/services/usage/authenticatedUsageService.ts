
import { supabase } from '@/integrations/supabase/client';
import { 
  UsageRecord, 
  AUTHENTICATED_LAWYER_LIMIT, 
  AUTHENTICATED_SEARCH_LIMIT 
} from '@/types/freemium';

export class AuthenticatedUsageService {
  async getUsage(userId: string): Promise<UsageRecord> {
    console.log('🔐 Processing authenticated user');
    const currentMonth = new Date().toISOString().slice(0, 7);
    
    const { data, error } = await supabase
      .from('user_usage_tracking' as any)
      .select('*')
      .eq('user_id', userId)
      .eq('month', currentMonth)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('❌ Error checking usage:', error);
      throw error;
    }

    const defaultUsage: UsageRecord = {
      lawyer_views_used: 0,
      searches_used: 0,
    };

    return (data && !error) ? {
      lawyer_views_used: (data as any).lawyer_views_used || 0,
      searches_used: (data as any).searches_used || 0,
    } : defaultUsage;
  }

  async trackLawyerView(userId: string, currentUsage: UsageRecord): Promise<boolean> {
    console.log('👁️ Tracking authenticated lawyer view...');
    
    if (currentUsage.lawyer_views_used >= AUTHENTICATED_LAWYER_LIMIT) {
      console.log('🚫 Authenticated user limit reached');
      return false;
    }

    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      
      const { error } = await supabase
        .from('user_usage_tracking' as any)
        .upsert({
          user_id: userId,
          month: currentMonth,
          lawyer_views_used: currentUsage.lawyer_views_used + 1,
          searches_used: currentUsage.searches_used,
        }, {
          onConflict: 'user_id,month'
        });

      if (error) {
        console.error('❌ Error tracking lawyer view:', error);
        return false;
      }

      console.log('✅ Authenticated view tracked');
      return true;
    } catch (error) {
      console.error('❌ Error in trackLawyerView:', error);
      return false;
    }
  }

  async trackSearch(userId: string, currentUsage: UsageRecord): Promise<boolean> {
    console.log('🔍 Tracking authenticated search...');
    
    if (currentUsage.searches_used >= AUTHENTICATED_SEARCH_LIMIT) {
      console.log('🚫 Authenticated user search limit reached');
      return false;
    }

    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      
      const { error } = await supabase
        .from('user_usage_tracking' as any)
        .upsert({
          user_id: userId,
          month: currentMonth,
          lawyer_views_used: currentUsage.lawyer_views_used,
          searches_used: currentUsage.searches_used + 1,
        }, {
          onConflict: 'user_id,month'
        });

      if (error) {
        console.error('❌ Error tracking search:', error);
        return false;
      }

      console.log('✅ Authenticated search tracked');
      return true;
    } catch (error) {
      console.error('❌ Error in trackSearch:', error);
      return false;
    }
  }
}

export const authenticatedUsageService = new AuthenticatedUsageService();
