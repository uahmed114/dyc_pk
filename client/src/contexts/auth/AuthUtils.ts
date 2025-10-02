
import { User } from '@supabase/supabase-js';
import { Profile } from '@/types/profile';

export function getUserDisplayName(user: User | null, profile: Profile | null): string {
  // First try profile data
  if (profile && profile.first_name) {
    return profile.first_name + (profile.last_name ? ` ${profile.last_name}` : '');
  }
  
  // Then try metadata from OAuth providers
  if (user?.user_metadata) {
    const fullName = user.user_metadata.name || user.user_metadata.full_name;
    const firstName = user.user_metadata.first_name || user.user_metadata.given_name;
    const lastName = user.user_metadata.last_name || user.user_metadata.family_name;
    
    if (firstName) {
      return firstName + (lastName ? ` ${lastName}` : '');
    }
    
    if (fullName) {
      return fullName;
    }
  }
  
  // Fallback to email or generic name
  if (user?.email) {
    return user.email.split('@')[0];
  }
  
  return 'User';
}

export function extractNameFromMetadata(user: User | null) {
  if (!user?.user_metadata) return { firstName: null, lastName: null };
  
  const metadata = user.user_metadata;
  console.log('Extracting name from metadata:', metadata);
  
  // Try to get direct first and last name fields
  let firstName = metadata.first_name || metadata.given_name;
  let lastName = metadata.last_name || metadata.family_name;
  
  // If we couldn't find direct name fields, try to extract from the full name
  if (!firstName && !lastName) {
    const fullName = metadata.name || metadata.full_name;
    
    if (fullName) {
      const nameParts = fullName.split(' ');
      firstName = nameParts[0];
      
      if (nameParts.length > 1) {
        lastName = nameParts.slice(1).join(' ');
      }
    }
  }
  
  console.log('Extracted name:', firstName, lastName);
  return { firstName, lastName };
}

// New function to check if we should update profile with metadata
export function shouldUpdateProfileWithMetadata(profile: Profile | null, firstName: string | null, lastName: string | null): boolean {
  // If profile doesn't exist or has empty name fields but metadata has name info
  return Boolean(
    (firstName || lastName) && 
    (!profile?.first_name || !profile?.last_name)
  );
}
