
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProfileForm, { ProfileFormValues } from './ProfileForm';

interface ProfileCardProps {
  initialValues: ProfileFormValues;
  onSubmit: (values: ProfileFormValues) => Promise<void>;
}

const ProfileCard = ({ initialValues, onSubmit }: ProfileCardProps) => {
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Update your personal information
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm 
          initialValues={initialValues} 
          onSubmit={onSubmit} 
        />
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
