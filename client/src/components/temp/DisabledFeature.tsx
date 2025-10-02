import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface DisabledFeatureProps {
  title: string;
  description: string;
}

export const DisabledFeature: React.FC<DisabledFeatureProps> = ({ title, description }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title} (Coming Soon)</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};