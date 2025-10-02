
import React, { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { useAuthSession } from '@/hooks/useAuthSession';
import { Profile, UserType } from '@/types/profile';
import { 
  authSignInService,
  authSignUpService,
  authProfileService,
  authUserTypeService
} from '@/services/auth';
import { supabase } from '@/integrations/supabase/client';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { session, user, loading: sessionLoading } = useAuthSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Load user profile when session changes
  useEffect(() => {
    const loadProfile = async () => {
      if (user) {
        setProfileLoading(true);
        try {
          const profileData = await authProfileService.fetchProfile();
          // Handle array response from RPC function
          const profileRecord = Array.isArray(profileData) ? profileData[0] : profileData;
          if (profileRecord) {
            // Cast user_type to UserType to satisfy TypeScript
            const typedProfile: Profile = {
              ...profileRecord,
              user_type: profileRecord.user_type as UserType
            };
            setProfile(typedProfile);
            setUserType(profileRecord.user_type as UserType);
          } else {
            setProfile(null);
            setUserType('client');
          }
        } catch (error) {
          console.error('Error loading profile:', error);
        } finally {
          setProfileLoading(false);
        }
      } else {
        // Clear profile and userType when user is null
        console.log('🔍 AuthProvider: User is null, clearing profile and userType');
        setProfile(null);
        setUserType(null);
        setProfileLoading(false);
      }
    };

    if (!sessionLoading) {
      loadProfile();
    }
  }, [user, sessionLoading]);

  const signIn = async (email: string, password: string) => {
    await authSignInService.signInWithPassword(email, password);
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string, userType: UserType) => {
    await authSignUpService.signUp(email, password, firstName, lastName, userType);
  };

  const signOut = async () => {
    console.log('🔍 AuthProvider: Starting sign out process');
    
    // Immediately clear local state to update UI
    setProfile(null);
    setUserType(null);
    
    try {
      await authSignInService.signOut();
      console.log('🔍 AuthProvider: Server sign out successful');
    } catch (error) {
      console.error('🔍 AuthProvider: Server sign out failed, but local state cleared:', error);
      // Don't throw the error - local state is already cleared
      // The auth state change listener will handle the rest
    }
  };

  const signInWithGoogle = async (redirectTo?: string, userType?: UserType) => {
    await authSignInService.signInWithGoogle(redirectTo, userType);
  };

  const refreshProfile = async () => {
    if (user) {
      setProfileLoading(true);
      try {
        const profileData = await authProfileService.fetchProfile();
        // Handle array response from RPC function
        const profileRecord = Array.isArray(profileData) ? profileData[0] : profileData;
        if (profileRecord) {
          // Cast user_type to UserType to satisfy TypeScript
          const typedProfile: Profile = {
            ...profileRecord,
            user_type: profileRecord.user_type as UserType
          };
          setProfile(typedProfile);
          setUserType(profileRecord.user_type as UserType);
        } else {
          setProfile(null);
          setUserType('client');
        }
      } catch (error) {
        console.error('Error refreshing profile:', error);
      } finally {
        setProfileLoading(false);
      }
    }
  };

  const getDisplayName = (): string => {
    if (profile?.first_name) {
      return profile.last_name ? `${profile.first_name} ${profile.last_name}` : profile.first_name;
    }
    
    if (user?.user_metadata?.name) {
      return user.user_metadata.name;
    }
    
    if (user?.email) {
      return user.email.split('@')[0];
    }
    
    return 'User';
  };

  const isLawyer = (): boolean => {
    return userType === 'lawyer';
  };

  const isClient = (): boolean => {
    return userType === 'client';
  };

  const isAdmin = async (): Promise<boolean> => {
    if (!user) {
      console.log('🔍 AuthProvider isAdmin: No user found');
      return false;
    }
    
    try {
      console.log('🔍 AuthProvider isAdmin: Calling get_current_user_role for user:', user.id);
      console.log('🔍 AuthProvider isAdmin: User email:', user.email);
      
      const { data, error } = await supabase.rpc('get_current_user_role');
      
      if (error) {
        console.error('🔍 AuthProvider isAdmin: Error from RPC:', error);
        return false;
      }
      
      console.log('🔍 AuthProvider isAdmin: Raw RPC response:', data);
      console.log('🔍 AuthProvider isAdmin: Is admin?', data === 'admin');
      return data === 'admin'; // Only return true if role is specifically 'admin'
    } catch (error) {
      console.error('🔍 AuthProvider isAdmin: Exception in isAdmin function:', error);
      return false;
    }
  };

  const changeUserType = async (newUserType: UserType) => {
    if (user) {
      await authUserTypeService.updateUserType(user.id, newUserType);
      await refreshProfile();
    }
  };

  const updateProfileInfo = async (firstName: string, lastName: string) => {
    if (user) {
      await authProfileService.updateProfileInfo();
      await refreshProfile();
    }
  };

  const value = {
    session,
    user,
    profile,
    loading: sessionLoading, // Only use session loading for auth decisions
    profileLoading, // Separate loading state for profile-dependent features
    userType,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    refreshProfile,
    getDisplayName,
    isLawyer,
    isClient,
    isAdmin,
    changeUserType,
    updateProfileInfo,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
