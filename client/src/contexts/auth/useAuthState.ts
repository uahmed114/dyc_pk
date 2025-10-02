
import { useState, useEffect } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Profile, UserType } from '@/types/profile';
import { fetchUserProfile, updateProfileWithMetadata } from './authHelpers';

export function useAuthState() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);

  // Function to clear auth state
  const clearAuthState = () => {
    setSession(null);
    setUser(null);
    setProfile(null);
    setUserType(null);
  };

  // Function to load user profile
  const loadProfile = async (userId: string) => {
    try {
      const profileData = await fetchUserProfile(userId);
      
      if (profileData) {
        setProfile(profileData);
        if (profileData.user_type) {
          console.log('Setting user type to:', profileData.user_type);
          setUserType(profileData.user_type as UserType);
        }
      }
      
      // Check if we need to update the profile with metadata
      if (user) {
        const updatedProfile = await updateProfileWithMetadata(user, profileData);
        if (updatedProfile && updatedProfile !== profileData) {
          setProfile(updatedProfile);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error in loadProfile:', error);
      // If profile loading fails due to auth issues, clear the auth state
      if (error?.message?.includes('Session') || error?.message?.includes('Authentication')) {
        console.warn('Auth error detected, clearing auth state');
        clearAuthState();
      }
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log('Auth state changed:', event, newSession?.user);
        
        // Handle sign out events immediately
        if (event === 'SIGNED_OUT' || !newSession) {
          clearAuthState();
          setLoading(false);
          return;
        }

        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        if (newSession?.user) {
          // Defer profile loading to avoid blocking auth state updates
          setTimeout(() => {
            loadProfile(newSession.user.id);
          }, 0);
        } else {
          clearAuthState();
          setLoading(false);
        }
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession }, error }) => {
      if (error) {
        console.error('Error getting initial session:', error);
        clearAuthState();
        setLoading(false);
        return;
      }

      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      
      if (initialSession?.user) {
        loadProfile(initialSession.user.id);
      } else {
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    session,
    user,
    profile,
    userType,
    loading,
    refreshProfile,
    setProfile,
    setUserType
  };
}
