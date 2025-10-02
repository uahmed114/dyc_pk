
import { createContext } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { Profile, UserType } from '@/types/profile';

interface AuthContextProps {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean; // Only for session loading - immediate auth decisions
  profileLoading: boolean; // Separate loading state for profile data
  userType: UserType | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string, userType: UserType) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: (redirectTo?: string, userType?: UserType) => Promise<void>;
  refreshProfile: () => Promise<void>;
  getDisplayName: () => string;
  isLawyer: () => boolean;
  isClient: () => boolean;
  isAdmin: () => Promise<boolean>;
  changeUserType: (userType: UserType) => Promise<void>;
  updateProfileInfo: (firstName: string, lastName: string) => Promise<void>;
}

// Create context with undefined as default value
export const AuthContext = createContext<AuthContextProps | undefined>(undefined);
