import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { UserType } from '@/types/profile';
import { validateEmail, validatePassword, validateName } from '@/utils/security';

/**
 * Service handling sign-up related functionality with enhanced security
 */
export const authSignUpService = {
  /**
   * Sign up with email and password - automatically signs in user after registration
   */
  signUp: async (email: string, password: string, firstName: string, lastName: string, userType: UserType) => {
    console.log('🔍 authSignUpService.signUp starting with data:', {
      email,
      firstName,
      lastName,
      userType,
      passwordLength: password?.length
    });
    
    try {
      // Enhanced input validation
      if (!email || !password || !firstName || !lastName) {
        throw new Error('All fields are required');
      }

      // Email validation
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Password validation
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        throw new Error(`Password requirements not met: ${passwordValidation.errors.join(', ')}`);
      }

      // Name validation
      if (!validateName(firstName)) {
        throw new Error('First name contains invalid characters');
      }

      if (!validateName(lastName)) {
        throw new Error('Last name contains invalid characters');
      }

      // User type validation
      const validUserTypes: UserType[] = ['client', 'lawyer'];
      if (!validUserTypes.includes(userType)) {
        throw new Error('Invalid user type');
      }

      console.log('🔍 authSignUpService: Calling Supabase auth.signUp with options:', {
        email: email.trim().toLowerCase(),
        passwordLength: password?.length,
        userData: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          user_type: userType
        }
      });

      // Sign up the user - disable email confirmation for testing
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            user_type: userType
          }
          // Remove emailRedirectTo to avoid email confirmation flow
        },
      });

      console.log('🔍 authSignUpService: Supabase auth.signUp result - error:', error);

      if (error) {
        // Sanitize error messages
        let userFriendlyMessage = 'Sign up failed. Please try again.';
        
        if (error.message.includes('User already registered')) {
          userFriendlyMessage = 'An account with this email already exists. Please sign in instead.';
        } else if (error.message.includes('Password')) {
          userFriendlyMessage = 'Password does not meet requirements. Please choose a stronger password.';
        } else if (error.message.includes('Email')) {
          userFriendlyMessage = 'Please enter a valid email address.';
        }

        toast({
          variant: "destructive",
          title: "Sign up failed",
          description: userFriendlyMessage,
        });
        throw new Error(userFriendlyMessage);
      }

      // Check if user was created successfully
      if (data?.user) {
        console.log('🔍 authSignUpService: User created successfully:', data.user.id);
        
        // If there's no session, the user needs to sign in manually
        if (!data.session) {
          console.log('🔍 authSignUpService: No session created, user needs to sign in manually');
          toast({
            title: "Account created successfully",
            description: "Please sign in with your new account.",
          });
          return;
        }
        
        console.log('🔍 authSignUpService: User signed in automatically');
      }

      console.log('🔍 authSignUpService: Sign up successful, showing toast');
      
      toast({
        title: "Account created",
        description: "You have been signed in successfully!",
      });
    } catch (error) {
      console.error('🔍 authSignUpService: Exception caught:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }
};