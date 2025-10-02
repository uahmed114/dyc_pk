
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { triggerBatchPhotoExtraction, getAllLawyerPhotos } from '@/services/lawyers/lawyerPhotoService';
import { Loader2, Play, CheckCircle, XCircle, Eye } from 'lucide-react';

const BatchPhotoExtraction = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [allPhotos, setAllPhotos] = useState<any[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const { toast } = useToast();

  const handleBatchExtraction = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      console.log('Starting batch photo extraction...');
      
      toast({
        title: "Batch Extraction Started",
        description: "Processing all lawyers for photo extraction. This may take several minutes...",
      });

      const extractionResult = await triggerBatchPhotoExtraction();
      
      setResults(extractionResult);
      
      if (extractionResult.success) {
        toast({
          title: "Batch Extraction Complete",
          description: `Successfully processed ${extractionResult.results?.results?.successful || 0} lawyers`,
        });
      } else {
        toast({
          title: "Batch Extraction Failed",
          description: extractionResult.error || "An error occurred during batch processing",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Batch extraction error:', error);
      toast({
        title: "Batch Extraction Failed",
        description: "An error occurred during batch processing",
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleViewAllPhotos = async () => {
    setIsLoadingPhotos(true);
    try {
      const photos = await getAllLawyerPhotos();
      setAllPhotos(photos);
    } catch (error) {
      console.error('Error loading photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    } finally {
      setIsLoadingPhotos(false);
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Batch Photo Extraction</h1>
        <p className="text-gray-600">
          Extract and store lawyer photos from Justia profiles and social media links for all lawyers in the lawyers_v2 database.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              Run Batch Extraction
            </CardTitle>
            <CardDescription>
              This will process all lawyers from the lawyers_v2 table and attempt to extract their profile photos from available sources.
              The process may take several minutes depending on the number of lawyers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleBatchExtraction} 
              disabled={isRunning}
              size="lg"
              className="w-full"
            >
              {isRunning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start Batch Extraction
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {results && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {results.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                Extraction Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 p-4 rounded-lg">
                <pre className="text-sm overflow-auto">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              View Extracted Photos
            </CardTitle>
            <CardDescription>
              View all photos that have been extracted and stored in the database.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleViewAllPhotos} 
              disabled={isLoadingPhotos}
              variant="outline"
              className="mb-4"
            >
              {isLoadingPhotos ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  Load All Photos
                </>
              )}
            </Button>

            {allPhotos.length > 0 && (
              <div className="grid gap-4 mt-4">
                <p className="text-sm text-gray-600 mb-2">
                  Found {allPhotos.length} extracted photos
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                  {allPhotos.map((photo) => (
                    <div key={photo.id} className="border rounded p-3">
                      <img 
                        src={photo.photo_url} 
                        alt={`Lawyer ${photo.lawyer_id}`}
                        className="w-full h-32 object-cover rounded mb-2"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <div className="text-xs space-y-1">
                        <p><strong>Lawyer ID:</strong> {photo.lawyer_id}</p>
                        <p><strong>Source:</strong> {photo.source_type}</p>
                        <p><strong>Verified:</strong> {photo.is_verified ? 'Yes' : 'No'}</p>
                        <p className="truncate"><strong>URL:</strong> {photo.photo_url}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BatchPhotoExtraction;
