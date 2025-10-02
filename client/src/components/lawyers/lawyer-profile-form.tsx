import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const LawyerProfileForm = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lawyer Profile Form (Coming Soon)</CardTitle>
        <CardDescription>Profile form will be available once lawyers table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};

export default LawyerProfileForm;