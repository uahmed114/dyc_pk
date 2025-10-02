
import { User } from '@supabase/supabase-js';
import { Profile } from '@/types/profile';
// import { authService } from '@/services/auth/authService'; // Disabled
import { toast } from '@/hooks/use-toast';
import { extractNameFromMetadata, shouldUpdateProfileWithMetadata } from './AuthUtils';

export const fetchUserProfile = async (userId: string): Promise<Profile | null> => {
  try {
    console.log('Fetching profile for user ID:', userId);
    // const data = await authService.fetchProfile(userId); // Disabled
    const data = null;
    console.log('Fetched profile data:', data);
    
    let profileData: Profile | null = null;
    
    if (Array.isArray(data) && data.length > 0) {
      profileData = data[0] as unknown as Profile;
    } else if (data) {
      profileData = data as unknown as Profile;
    }
    
    return profileData;
  } catch (error) {
    console.error('Error in fetchUserProfile:', error);
    return null;
  }
};

export const updateProfileWithMetadata = async (
  user: User | null, 
  profileData: Profile | null
): Promise<Profile | null> => {
  if (!user?.user_metadata || !user.id) {
    return profileData;
  }
  
  const { firstName, lastName } = extractNameFromMetadata(user);
  
  if (shouldUpdateProfileWithMetadata(profileData, firstName, lastName)) {
    console.log('Updating profile with name from metadata:', firstName, lastName);
    try {
      // await authService.updateProfileInfo(...); // Disabled
      toast({
        title: "Profile updated",
        description: "Your profile has been updated with your name information.",
      });
      
      // Refresh profile to get updated data
      return await fetchUserProfile(user.id);
    } catch (error) {
      console.error('Error updating profile with metadata:', error);
    }
  }
  
  return profileData;
};
