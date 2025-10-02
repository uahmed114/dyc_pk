
import { useState, useEffect } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook for managing the auth session
 */
export function useAuthSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        console.log('🔍 useAuthSession: Auth state change event:', event);
        console.log('🔍 useAuthSession: New session exists:', !!newSession);
        console.log('🔍 useAuthSession: New user exists:', !!newSession?.user);
        
        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        // Ensure loading is false when auth state changes
        if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') {
          setLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log('🔍 useAuthSession: Initial session loaded:', !!initialSession);
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { session, user, loading };
}
