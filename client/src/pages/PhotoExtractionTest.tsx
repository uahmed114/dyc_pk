
import React from 'react';
import { PhotoExtractionAdmin } from '@/components/admin/PhotoExtractionAdmin';
import { PhotoDebugPanel } from '@/components/debug/PhotoDebugPanel';
import QuickPhotoTest from '@/components/admin/QuickPhotoTest';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const PhotoExtractionTest = () => {
  return (
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Photo Extraction Administration</h1>
        <p className="text-gray-600">
          Extract and manage lawyer profile photos from Justia and other sources.
        </p>
      </div>

      <Tabs defaultValue="quick-test" className="space-y-6">
        <TabsList>
          <TabsTrigger value="quick-test">Quick Test</TabsTrigger>
          <TabsTrigger value="extraction">Photo Extraction</TabsTrigger>
          <TabsTrigger value="debug">Debug Photos</TabsTrigger>
        </TabsList>

        <TabsContent value="quick-test">
          <QuickPhotoTest />
        </TabsContent>

        <TabsContent value="extraction">
          <PhotoExtractionAdmin />
        </TabsContent>

        <TabsContent value="debug">
          <PhotoDebugPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PhotoExtractionTest;
