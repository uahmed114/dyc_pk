import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const EnhancedBulkUploadManager = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Upload Manager (Coming Soon)</CardTitle>
        <CardDescription>Upload management will be available once state_upload_tracking table is created</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This feature is temporarily disabled during database migration.</p>
      </CardContent>
    </Card>
  );
};

export default EnhancedBulkUploadManager;