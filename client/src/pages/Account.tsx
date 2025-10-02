
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { useAuth } from '@/contexts/auth';
import { toast } from '@/hooks/use-toast';
import UserTypeSelector from '@/components/auth/UserTypeSelector';
import AccountInfoCard from '@/components/account/AccountInfoCard';
import ProfileCard from '@/components/account/ProfileCard';
import { ProfileFormValues } from '@/components/account/ProfileForm';

const Account = () => {
  const navigate = useNavigate();
  const { user, profile, updateProfileInfo, signOut, getDisplayName } = useAuth();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/signin');
    }
  }, [user, navigate]);

  // Initialize form with best available name values
  const getInitialValues = (): ProfileFormValues => {
    // First try profile data
    if (profile) {
      return {
        firstName: profile.first_name || '',
        lastName: profile.last_name || ''
      };
    }
    
    // Then try metadata from OAuth providers
    if (user?.user_metadata) {
      return {
        firstName: user.user_metadata.first_name || user.user_metadata.given_name || '',
        lastName: user.user_metadata.last_name || user.user_metadata.family_name || ''
      };
    }
    
    // Fallback to empty values
    return {
      firstName: '',
      lastName: ''
    };
  };

  const handleProfileSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    
    try {
      await updateProfileInfo(values.firstName, values.lastName);
      
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        variant: "destructive",
        title: "Error updating profile",
        description: error.message,
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) {
    return null; // Will redirect in useEffect
  }

  const displayName = getDisplayName();
  const fullName = profile && (profile.first_name || profile.last_name) 
    ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() 
    : displayName;

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow py-12 px-4">
        <div className="container max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Account</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <AccountInfoCard 
                user={user}
                displayName={displayName}
                fullName={fullName}
                profile={profile}
                onSignOut={handleSignOut}
              />
            </div>
            
            <div className="md:col-span-2">
              <ProfileCard 
                initialValues={getInitialValues()}
                onSubmit={handleProfileSubmit}
              />
              
              <UserTypeSelector />
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Account;
