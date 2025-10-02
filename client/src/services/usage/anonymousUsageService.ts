
import { storageManager } from '@/utils/storage/StorageManager';
import { 
  AnonymousUsageRecord, 
  ANONYMOUS_STORAGE_KEY, 
  ANONYMOUS_LAWYER_LIMIT, 
  ANONYMOUS_SEARCH_LIMIT 
} from '@/types/freemium';

export class AnonymousUsageService {
  getUsage(): AnonymousUsageRecord {
    try {
      console.log('🔍 Getting anonymous usage...');
      const stored = storageManager.getItem(ANONYMOUS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const currentMonth = new Date().toISOString().slice(0, 7);
        
        // Reset if it's a new month
        if (parsed.month !== currentMonth) {
          const resetUsage = {
            month: currentMonth,
            lawyer_views_used: 0,
            searches_used: 0,
          };
          storageManager.setItem(ANONYMOUS_STORAGE_KEY, JSON.stringify(resetUsage));
          console.log('📅 Reset usage for new month:', currentMonth);
          return resetUsage;
        }
        
        console.log('📊 Retrieved existing usage:', parsed);
        return parsed;
      }
      
      // Create new anonymous usage record
      const newUsage = {
        month: new Date().toISOString().slice(0, 7),
        lawyer_views_used: 0,
        searches_used: 0,
      };
      storageManager.setItem(ANONYMOUS_STORAGE_KEY, JSON.stringify(newUsage));
      console.log('🆕 Created new usage record:', newUsage);
      return newUsage;
    } catch (error) {
      console.error('❌ Error in getAnonymousUsage:', error);
      // Return safe defaults if everything fails
      return {
        month: new Date().toISOString().slice(0, 7),
        lawyer_views_used: 0,
        searches_used: 0,
      };
    }
  }

  updateUsage(updates: Partial<{ lawyer_views_used: number; searches_used: number }>): AnonymousUsageRecord | null {
    try {
      console.log('📝 Updating anonymous usage:', updates);
      const current = this.getUsage();
      const updated = { ...current, ...updates };
      const success = storageManager.setItem(ANONYMOUS_STORAGE_KEY, JSON.stringify(updated));
      if (success) {
        console.log('✅ Successfully updated usage:', updated);
        return updated;
      }
      console.log('❌ Failed to save updated usage');
      return null;
    } catch (error) {
      console.error('❌ Error updating anonymous usage:', error);
      return null;
    }
  }

  canViewLawyer(): boolean {
    const usage = this.getUsage();
    const canView = usage.lawyer_views_used < ANONYMOUS_LAWYER_LIMIT;
    console.log('🔍 Can view lawyer?', canView, `(${usage.lawyer_views_used}/${ANONYMOUS_LAWYER_LIMIT})`);
    return canView;
  }

  canSearch(): boolean {
    const usage = this.getUsage();
    const canSearch = usage.searches_used < ANONYMOUS_SEARCH_LIMIT;
    console.log('🔍 Can search?', canSearch, `(${usage.searches_used}/${ANONYMOUS_SEARCH_LIMIT})`);
    return canSearch;
  }

  trackLawyerView(): boolean {
    console.log('👁️ Attempting to track anonymous lawyer view...');
    const current = this.getUsage();
    
    if (current.lawyer_views_used >= ANONYMOUS_LAWYER_LIMIT) {
      console.log('🚫 Anonymous lawyer view limit reached:', current.lawyer_views_used, '>=', ANONYMOUS_LAWYER_LIMIT);
      return false;
    }
    
    const updated = this.updateUsage({
      lawyer_views_used: current.lawyer_views_used + 1,
    });
    
    if (updated) {
      console.log('✅ Anonymous lawyer view tracked successfully. New count:', updated.lawyer_views_used);
      return true;
    }
    
    console.log('❌ Failed to track anonymous lawyer view');
    return false;
  }

  trackSearch(): boolean {
    console.log('🔍 Attempting to track anonymous search...');
    const current = this.getUsage();
    
    if (current.searches_used >= ANONYMOUS_SEARCH_LIMIT) {
      console.log('🚫 Anonymous search limit reached:', current.searches_used, '>=', ANONYMOUS_SEARCH_LIMIT);
      return false;
    }
    
    const updated = this.updateUsage({
      searches_used: current.searches_used + 1,
    });
    
    if (updated) {
      console.log('✅ Anonymous search tracked successfully. New count:', updated.searches_used);
      return true;
    }
    
    console.log('❌ Failed to track anonymous search');
    return false;
  }
}

export const anonymousUsageService = new AnonymousUsageService();
