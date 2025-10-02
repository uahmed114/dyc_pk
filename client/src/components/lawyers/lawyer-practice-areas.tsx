import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const LawyerPracticeAreas = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Practice Areas Management (Coming Soon)</CardTitle>
        <CardDescription>Practice areas management will be available once lawyer_practice_areas table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};

export default LawyerPracticeAreas;