
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { UserType } from '@/types/profile';

/**
 * Service handling user type functionality
 */
export const authUserTypeService = {
  /**
   * Update user type
   */
  updateUserType: async (userId: string, userType: UserType) => {
    try {
      // Fix the TypeScript error by explicitly typing the function call
      const { error } = await supabase.rpc(
        'update_user_type' as any, 
        { 
          user_id: userId, 
          user_type: userType 
        }
      );

      if (error) {
        toast({
          variant: "destructive",
          title: "Error updating user type",
          description: error.message,
        });
        throw error;
      }

      toast({
        title: "User type updated",
        description: `Your account is now set as ${userType}.`,
      });
      
      return true;
    } catch (error) {
      console.error('Error in updateUserType:', error);
      throw error;
    }
  }
};
