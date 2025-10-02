import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const SitemapGenerator = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sitemap Generator (Coming Soon)</CardTitle>
        <CardDescription>Sitemap generation will be available once lawyers_v2 table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};