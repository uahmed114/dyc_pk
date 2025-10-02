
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
          return resetUsage;
        }
        
        return parsed;
      }
      
      // Create new anonymous usage record
      const newUsage = {
        month: new Date().toISOString().slice(0, 7),
        lawyer_views_used: 0,
        searches_used: 0,
      };
      storageManager.setItem(ANONYMOUS_STORAGE_KEY, JSON.stringify(newUsage));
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
      const current = this.getUsage();
      const updated = { ...current, ...updates };
      const success = storageManager.setItem(ANONYMOUS_STORAGE_KEY, JSON.stringify(updated));
      if (success) {
        return updated;
      }
      return null;
    } catch (error) {
      console.error('❌ Error updating anonymous usage:', error);
      return null;
    }
  }

  canViewLawyer(): boolean {
    const usage = this.getUsage();
    const canView = usage.lawyer_views_used < ANONYMOUS_LAWYER_LIMIT;
    return canView;
  }

  canSearch(): boolean {
    const usage = this.getUsage();
    const canSearch = usage.searches_used < ANONYMOUS_SEARCH_LIMIT;
    return canSearch;
  }

  trackLawyerView(): boolean {
    const current = this.getUsage();
    
    if (current.lawyer_views_used >= ANONYMOUS_LAWYER_LIMIT) {
      return false;
    }
    
    const updated = this.updateUsage({
      lawyer_views_used: current.lawyer_views_used + 1,
    });
    
    if (updated) {
      return true;
    }
    
    return false;
  }

  trackSearch(): boolean {
    const current = this.getUsage();
    
    if (current.searches_used >= ANONYMOUS_SEARCH_LIMIT) {
      return false;
    }
    
    const updated = this.updateUsage({
      searches_used: current.searches_used + 1,
    });
    
    if (updated) {
      return true;
    }
    
    return false;
  }
}

export const anonymousUsageService = new AnonymousUsageService();
