
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth';
import { 
  FreemiumUsage, 
  ANONYMOUS_LAWYER_LIMIT, 
  ANONYMOUS_SEARCH_LIMIT,
  AUTHENTICATED_LAWYER_LIMIT,
  AUTHENTICATED_SEARCH_LIMIT
} from '@/types/freemium';
import { anonymousUsageService } from '@/services/usage/anonymousUsageService';
import { authenticatedUsageService } from '@/services/usage/authenticatedUsageService';

export function useFreemiumUsage() {
  const { user } = useAuth();
  const [usage, setUsage] = useState<FreemiumUsage | null>(null);
  const [loading, setLoading] = useState(true);

  const checkUsage = useCallback(async () => {
    setLoading(true);
    
    try {
      if (!user) {
        // Handle anonymous user
        const anonymousUsage = anonymousUsageService.getUsage();
        
        const newUsage = {
          lawyerViewsUsed: anonymousUsage.lawyer_views_used,
          lawyerViewsLimit: ANONYMOUS_LAWYER_LIMIT,
          searchesUsed: anonymousUsage.searches_used,
          searchesLimit: ANONYMOUS_SEARCH_LIMIT,
          monthlyResetDate: `${anonymousUsage.month}-01`,
          canViewLawyer: anonymousUsage.lawyer_views_used < ANONYMOUS_LAWYER_LIMIT,
          canSearch: anonymousUsage.searches_used < ANONYMOUS_SEARCH_LIMIT,
          isAnonymous: true,
        };
        
        setUsage(newUsage);
        return;
      }

      // Handle authenticated user
      const usageData = await authenticatedUsageService.getUsage(user.id);
      const currentMonth = new Date().toISOString().slice(0, 7);

      const newUsage = {
        lawyerViewsUsed: usageData.lawyer_views_used,
        lawyerViewsLimit: AUTHENTICATED_LAWYER_LIMIT,
        searchesUsed: usageData.searches_used,
        searchesLimit: AUTHENTICATED_SEARCH_LIMIT,
        monthlyResetDate: `${currentMonth}-01`,
        canViewLawyer: usageData.lawyer_views_used < AUTHENTICATED_LAWYER_LIMIT,
        canSearch: usageData.searches_used < AUTHENTICATED_SEARCH_LIMIT,
        isAnonymous: false,
      };

      setUsage(newUsage);
    } catch (error) {
      console.error('❌ Error in checkUsage:', error);
      // Set fallback state to prevent complete failure
      setUsage({
        lawyerViewsUsed: 0,
        lawyerViewsLimit: user ? AUTHENTICATED_LAWYER_LIMIT : ANONYMOUS_LAWYER_LIMIT,
        searchesUsed: 0,
        searchesLimit: user ? AUTHENTICATED_SEARCH_LIMIT : ANONYMOUS_SEARCH_LIMIT,
        monthlyResetDate: new Date().toISOString().slice(0, 10),
        canViewLawyer: true,
        canSearch: true,
        isAnonymous: !user,
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const trackLawyerView = useCallback(async () => {
    if (!usage) {
      return false;
    }

    
    if (!user) {
      // Handle anonymous user
      if (!anonymousUsageService.canViewLawyer()) {
        return false;
      }

      const success = anonymousUsageService.trackLawyerView();
      if (success) {
        // Update local state immediately
        const updatedUsage = anonymousUsageService.getUsage();
        setUsage(prev => prev ? {
          ...prev,
          lawyerViewsUsed: updatedUsage.lawyer_views_used,
          canViewLawyer: updatedUsage.lawyer_views_used < ANONYMOUS_LAWYER_LIMIT,
        } : null);
          lawyerViewsUsed: updatedUsage.lawyer_views_used,
          canViewLawyer: updatedUsage.lawyer_views_used < ANONYMOUS_LAWYER_LIMIT
        });
      } else {
      }
      return success;
    }

    // Handle authenticated user
    if (usage.lawyerViewsUsed >= usage.lawyerViewsLimit) {
      return false;
    }

    const success = await authenticatedUsageService.trackLawyerView(user.id, {
      lawyer_views_used: usage.lawyerViewsUsed,
      searches_used: usage.searchesUsed,
    });

    if (success) {
      // Update local state immediately
      const newViewsUsed = usage.lawyerViewsUsed + 1;
      setUsage(prev => prev ? {
        ...prev,
        lawyerViewsUsed: newViewsUsed,
        canViewLawyer: newViewsUsed < prev.lawyerViewsLimit,
      } : null);
        lawyerViewsUsed: newViewsUsed,
        canViewLawyer: newViewsUsed < usage.lawyerViewsLimit
      });
    } else {
    }

    return success;
  }, [user, usage]);

  const trackSearch = useCallback(async () => {
    if (!usage) {
      return false;
    }

    
    if (!user) {
      // Handle anonymous user
      if (!anonymousUsageService.canSearch()) {
        return false;
      }

      const success = anonymousUsageService.trackSearch();
      if (success) {
        // Update local state immediately
        const updatedUsage = anonymousUsageService.getUsage();
        setUsage(prev => prev ? {
          ...prev,
          searchesUsed: updatedUsage.searches_used,
          canSearch: updatedUsage.searches_used < ANONYMOUS_SEARCH_LIMIT,
        } : null);
          searchesUsed: updatedUsage.searches_used,
          canSearch: updatedUsage.searches_used < ANONYMOUS_SEARCH_LIMIT
        });
      } else {
      }
      return success;
    }

    // Handle authenticated user
    if (usage.searchesUsed >= usage.searchesLimit) {
      return false;
    }

    const success = await authenticatedUsageService.trackSearch(user.id, {
      lawyer_views_used: usage.lawyerViewsUsed,
      searches_used: usage.searchesUsed,
    });

    if (success) {
      // Update local state immediately
      const newSearchesUsed = usage.searchesUsed + 1;
      setUsage(prev => prev ? {
        ...prev,
        searchesUsed: newSearchesUsed,
        canSearch: newSearchesUsed < prev.searchesLimit,
      } : null);
        searchesUsed: newSearchesUsed,
        canSearch: newSearchesUsed < usage.searchesLimit
      });
    } else {
    }

    return success;
  }, [user, usage]);

  useEffect(() => {
    checkUsage();
  }, [checkUsage]);

  return {
    usage,
    loading,
    trackLawyerView,
    trackSearch,
    refreshUsage: checkUsage,
  };
}
