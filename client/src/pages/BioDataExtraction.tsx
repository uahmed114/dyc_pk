
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { BioExtractionPanel } from '@/components/lawyers/bio-extraction-panel';
import { GenderDetectionPanel } from '@/components/lawyers/gender-detection-panel';
import { PracticeAreasAdminPanel } from '@/components/lawyers/practice-areas-admin-panel';
import { MultiPlatformExtractionPanel } from '@/components/lawyers/multi-platform-extraction-panel';
import { PhotoExtractionPanel } from '@/components/lawyers/photo-extraction-panel';

const BioDataExtraction = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50 py-8">
        <div className="container">
          <PageHeader 
            title="Bio Data Extraction & Management" 
            description="Extract and manage lawyer bio data from various sources"
            className="mb-8"
          />
          
          <Tabs defaultValue="extraction" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="extraction">Bio Extraction</TabsTrigger>
              <TabsTrigger value="photos">Photo Extraction</TabsTrigger>
              <TabsTrigger value="gender">Gender Detection</TabsTrigger>
              <TabsTrigger value="practice-areas">Practice Areas</TabsTrigger>
              <TabsTrigger value="multi-platform">Multi-Platform</TabsTrigger>
            </TabsList>
            
            <TabsContent value="extraction">
              <BioExtractionPanel />
            </TabsContent>
            
            <TabsContent value="photos">
              <PhotoExtractionPanel />
            </TabsContent>
            
            <TabsContent value="gender">
              <GenderDetectionPanel />
            </TabsContent>
            
            <TabsContent value="practice-areas">
              <PracticeAreasAdminPanel />
            </TabsContent>
            
            <TabsContent value="multi-platform">
              <MultiPlatformExtractionPanel />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default BioDataExtraction;
