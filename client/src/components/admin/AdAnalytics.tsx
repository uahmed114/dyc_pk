import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const AdAnalytics = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ad Analytics (Coming Soon)</CardTitle>
        <CardDescription>Analytics dashboard will be available once ad_analytics table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};

export default AdAnalytics;