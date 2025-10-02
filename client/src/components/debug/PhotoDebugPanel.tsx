import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const PhotoDebugPanel = () => {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Photo Debug Panel (Coming Soon)</CardTitle>
        <CardDescription>
          Photo debugging will be available once lawyer_photos table is created
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};