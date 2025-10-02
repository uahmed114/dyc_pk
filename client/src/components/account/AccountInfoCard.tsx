
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from '@supabase/supabase-js';
import { Profile } from '@/types/profile';

interface AccountInfoCardProps {
  user: User;
  displayName: string;
  fullName: string;
  profile: Profile | null;
  onSignOut: () => Promise<void>;
}

const AccountInfoCard = ({ user, displayName, fullName, profile, onSignOut }: AccountInfoCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Info</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Email</p>
          <p className="font-medium">{user.email}</p>
        </div>
        <div className="space-y-2 mt-4">
          <p className="text-sm text-muted-foreground">Name</p>
          <p className="font-medium">{fullName}</p>
        </div>
        <div className="space-y-2 mt-4">
          <p className="text-sm text-muted-foreground">Account Type</p>
          <p className="font-medium capitalize">{profile?.user_type || 'Not Set'}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          variant="outline" 
          className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
          onClick={onSignOut}
        >
          Sign out
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AccountInfoCard;
