
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { UserType } from '@/types/profile';
import { validateEmail } from '@/utils/security';

/**
 * Service handling sign-in related functionality with enhanced security
 */
export const authSignInService = {
  /**
   * Sign in with email and password
   */
  signInWithPassword: async (email: string, password: string) => {
    try {
      // Enhanced input validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      // Email validation
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        // Sanitize error messages for user display
        let userFriendlyMessage = 'Sign in failed. Please check your credentials and try again.';
        
        if (error.message.includes('Invalid login credentials')) {
          userFriendlyMessage = 'Invalid email or password. Please try again.';
        } else if (error.message.includes('Too many requests')) {
          userFriendlyMessage = 'Too many sign in attempts. Please wait a few minutes before trying again.';
        }

        toast({
          variant: "destructive",
          title: "Sign in failed",
          description: userFriendlyMessage,
        });
        throw new Error(userFriendlyMessage);
      }

      toast({
        title: "Welcome back!",
        description: "You have been signed in successfully.",
      });
    } catch (error) {
      console.error('Error in signInWithPassword:', error);
      throw error;
    }
  },

  /**
   * Sign in with Google OAuth
   */
  signInWithGoogle: async (redirectTo?: string, userType?: UserType) => {
    try {
      const baseUrl = window.location.origin;
      let redirectUrl = baseUrl;
      
      if (redirectTo) {
        redirectUrl = `${baseUrl}/${redirectTo}`;
      }

      console.log('Google OAuth redirect URL:', redirectUrl);
      console.log('User type for Google OAuth:', userType);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: userType ? {
            user_type: userType
          } : undefined
        }
      });

      if (error) {
        console.error('Google OAuth error:', error);
        toast({
          variant: "destructive",
          title: "Google sign in failed",
          description: "Unable to sign in with Google. Please try again or use email and password.",
        });
        throw error;
      }
    } catch (error) {
      console.error('Error in signInWithGoogle:', error);
      throw error;
    }
  },

  /**
   * Sign out with enhanced error handling
   */
  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('Sign out error:', error);
        // Don't throw on sign out errors - force the client-side sign out
        toast({
          variant: "destructive",
          title: "Sign out warning",
          description: "There was an issue signing out on the server, but you've been signed out locally.",
        });
      } else {
        toast({
          title: "Signed out",
          description: "You have been signed out successfully.",
        });
      }
    } catch (error) {
      console.error('Error in signOut:', error);
      // Don't re-throw sign out errors - always allow local sign out
      toast({
        variant: "destructive",
        title: "Sign out warning",
        description: "There was an issue signing out, but you've been signed out locally.",
      });
    }
  }
};
