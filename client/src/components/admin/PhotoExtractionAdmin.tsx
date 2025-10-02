
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { extractPhotoForLawyerV2, triggerBatchPhotoExtraction } from '@/services/lawyers/lawyerPhotoService';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, User, Users, CheckCircle, XCircle } from 'lucide-react';

export const PhotoExtractionAdmin = () => {
  const [singleLawyerId, setSingleLawyerId] = useState('');
  const [singleSourceUrl, setSingleSourceUrl] = useState('');
  const [isSingleExtracting, setIsSingleExtracting] = useState(false);
  const [isBatchExtracting, setIsBatchExtracting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const { toast } = useToast();

  const handleSingleExtraction = async () => {
    if (!singleLawyerId || !singleSourceUrl) {
      toast({
        title: "Missing Information",
        description: "Please provide both lawyer ID and source URL",
        variant: "destructive",
      });
      return;
    }

    setIsSingleExtracting(true);
    try {
      console.log('🔄 Starting single photo extraction for:', singleLawyerId, singleSourceUrl);
      
      const result = await extractPhotoForLawyerV2(
        singleLawyerId, 
        singleSourceUrl, 
        'justia'
      );

      console.log('📸 Single extraction result:', result);
      setResults([result]);

      if (result.success) {
        toast({
          title: "Photo Extraction Successful",
          description: `Successfully extracted photo for lawyer ${singleLawyerId}`,
        });
      } else {
        toast({
          title: "Photo Extraction Failed",
          description: result.error || "Failed to extract photo",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('💥 Single extraction error:', error);
      toast({
        title: "Extraction Error",
        description: "An error occurred during photo extraction",
        variant: "destructive",
      });
    } finally {
      setIsSingleExtracting(false);
    }
  };

  const handleBatchExtraction = async () => {
    setIsBatchExtracting(true);
    try {
      console.log('🔄 Starting batch photo extraction...');
      
      const result = await triggerBatchPhotoExtraction();
      
      console.log('📸 Batch extraction result:', result);
      setResults(result);

      if (result.success) {
        toast({
          title: "Batch Extraction Complete",
          description: `Successfully processed batch extraction`,
        });
      } else {
        toast({
          title: "Batch Extraction Failed",
          description: result.error || "Failed to run batch extraction",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('💥 Batch extraction error:', error);
      toast({
        title: "Batch Extraction Error",
        description: "An error occurred during batch extraction",
        variant: "destructive",
      });
    } finally {
      setIsBatchExtracting(false);
    }
  };

  const populateAbelPenaExample = () => {
    setSingleLawyerId('154dd10f-4c1a-4f94-8b1f-5d4c8e2a3b7f'); // Abel Pena Ortiz II's ID from the screenshot
    setSingleSourceUrl('https://lawyers.justia.com/lawyer/abel-pena-ortiz-ii-254610');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Single Lawyer Photo Extraction
          </CardTitle>
          <CardDescription>
            Extract photo for a specific lawyer by providing their ID and Justia URL
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="lawyerId">Lawyer V2 ID</Label>
              <Input
                id="lawyerId"
                value={singleLawyerId}
                onChange={(e) => setSingleLawyerId(e.target.value)}
                placeholder="Enter lawyer UUID"
              />
            </div>
            <div>
              <Label htmlFor="sourceUrl">Justia Profile URL</Label>
              <Input
                id="sourceUrl"
                value={singleSourceUrl}
                onChange={(e) => setSingleSourceUrl(e.target.value)}
                placeholder="https://lawyers.justia.com/lawyer/..."
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              onClick={handleSingleExtraction}
              disabled={isSingleExtracting}
              className="flex items-center gap-2"
            >
              {isSingleExtracting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <User className="h-4 w-4" />
              )}
              Extract Photo
            </Button>
            
            <Button
              onClick={populateAbelPenaExample}
              variant="outline"
              size="sm"
            >
              Use Abel Pena Example
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Batch Photo Extraction
          </CardTitle>
          <CardDescription>
            Extract photos for all lawyers who don't have photos yet (this may take several minutes)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleBatchExtraction}
            disabled={isBatchExtracting}
            className="flex items-center gap-2"
            size="lg"
          >
            {isBatchExtracting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Users className="h-4 w-4" />
            )}
            Start Batch Extraction
          </Button>
        </CardContent>
      </Card>

      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Extraction Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-4 rounded-md">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(results, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
