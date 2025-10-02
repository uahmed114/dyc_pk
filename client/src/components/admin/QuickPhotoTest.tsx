import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const QuickPhotoTest = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Photo Test (Coming Soon)</CardTitle>
        <CardDescription>Photo testing will be available once lawyers_v2 table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};

export default QuickPhotoTest;