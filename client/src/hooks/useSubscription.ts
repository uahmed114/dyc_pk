
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionStatus {
  subscribed: boolean;
  subscription_tier: string | null;
  subscription_end: string | null;
  loading: boolean;
}

// Cache for subscription status to prevent excessive API calls
const subscriptionCache = new Map<string, { data: SubscriptionStatus; timestamp: number }>();
const CACHE_DURATION = 300000; // 5 minutes

export function useSubscription() {
  const { user, session } = useAuth();
  const { toast } = useToast();
  
  // Initialize with loading false - we'll set it to true only when actually checking
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
    subscribed: false,
    subscription_tier: null,
    subscription_end: null,
    loading: false,
  });
  
  const isCheckingRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const checkSubscription = useCallback(async () => {
    // Early return if no user/session - don't set loading to true
    if (!user || !session?.access_token || isCheckingRef.current) {
      setSubscriptionStatus({
        subscribed: false,
        subscription_tier: null,
        subscription_end: null,
        loading: false,
      });
      return;
    }

    // Check cache first
    const cacheKey = user.id;
    const cached = subscriptionCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
      setSubscriptionStatus(cached.data);
      return;
    }

    // Only set loading to true when we're actually about to make a request
    setSubscriptionStatus(prev => ({ ...prev, loading: true }));
    isCheckingRef.current = true;

    try {
      console.log('Checking subscription status for user:', user.email);
      
      // Get a fresh session to ensure token is valid
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session?.access_token) {
        console.error('Session error:', sessionError);
        throw new Error('Invalid session');
      }

      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (error) {
        console.error('Subscription check error:', error);
        throw error;
      }

      const status = {
        subscribed: data?.subscribed || false,
        subscription_tier: data?.subscription_tier || null,
        subscription_end: data?.subscription_end || null,
        loading: false,
      };

      console.log('Subscription status for', user.email, ':', status);
      
      // Cache the result
      subscriptionCache.set(cacheKey, {
        data: status,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus(status);
    } catch (error) {
      console.error('Error checking subscription:', error);
      const status = {
        subscribed: false,
        subscription_tier: null,
        subscription_end: null,
        loading: false,
      };
      setSubscriptionStatus(status);
      
      // Cache the error result for a shorter time
      subscriptionCache.set(cacheKey, {
        data: status,
        timestamp: Date.now() - (CACHE_DURATION - 30000) // Expire in 30 seconds
      });

      // Only show error toast for non-auth errors
      if (!error.message?.includes('Session') && !error.message?.includes('Authentication')) {
        toast({
          title: "Subscription Check Failed",
          description: "Unable to verify subscription status. Please refresh the page.",
          variant: "destructive",
        });
      }
    } finally {
      isCheckingRef.current = false;
    }
  }, [user, session, toast]);

  const createCheckout = useCallback(async () => {
    if (!session?.access_token) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe.",
        variant: "destructive",
      });
      throw new Error('User not authenticated');
    }

    try {
      console.log('Creating checkout session...');
      
      // Get a fresh session
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session?.access_token) {
        throw new Error('Invalid session');
      }

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (error) throw error;

      console.log('Checkout session created:', data);
      if (data?.url) {
        window.open(data.url, '_blank');
        toast({
          title: "Checkout Opened",
          description: "A new tab has been opened for you to complete your subscription.",
        });
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Checkout Error",
        description: "Failed to create checkout session. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  }, [session, toast]);

  const openCustomerPortal = useCallback(async () => {
    if (!session?.access_token) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to manage your subscription.",
        variant: "destructive",
      });
      throw new Error('User not authenticated');
    }

    try {
      console.log('Opening customer portal...');
      
      // Get a fresh session
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session?.access_token) {
        throw new Error('Invalid session');
      }

      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
      });

      if (error) throw error;

      console.log('Customer portal session created:', data);
      if (data?.url) {
        window.open(data.url, '_blank');
        toast({
          title: "Customer Portal Opened",
          description: "A new tab has been opened for you to manage your subscription.",
        });
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Portal Error",
        description: "Failed to open customer portal. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  }, [session, toast]);

  // Helper method to check if user has access to premium features
  const hasAccess = useCallback((): boolean => {
    return user !== null && subscriptionStatus.subscribed;
  }, [user, subscriptionStatus.subscribed]);

  // Only check subscription if user exists and has valid session
  useEffect(() => {
    if (user && session?.access_token) {
      checkSubscription();
    } else {
      // Immediately set non-loading state for unauthenticated users
      setSubscriptionStatus({
        subscribed: false,
        subscription_tier: null,
        subscription_end: null,
        loading: false,
      });
    }
  }, [user, session?.access_token, checkSubscription]);

  // Clear cache and recheck when user changes (only if user exists)
  useEffect(() => {
    if (user) {
      // Clear cache for new user
      subscriptionCache.clear();
      checkSubscription();
    }
  }, [user?.email, checkSubscription]);

  // Only set up auto-refresh for authenticated users
  useEffect(() => {
    if (!user || !session?.access_token) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      checkSubscription();
    }, 300000); // Check every 5 minutes

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [user, session?.access_token, checkSubscription]);

  return {
    ...subscriptionStatus,
    hasAccess,
    checkSubscription,
    createCheckout,
    openCustomerPortal,
  };
}
