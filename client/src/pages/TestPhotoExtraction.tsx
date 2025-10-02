
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { extractPhotoForLawyerV2, triggerBatchPhotoExtraction } from '@/services/lawyers/lawyerPhotoService';

const TestPhotoExtraction = () => {
  // Pre-populate with Adam Steele's information for testing
  const [lawyerV2Id, setLawyerV2Id] = useState('0055f85d-485d-46cd-9db5-60b4d448f7f8');
  const [sourceUrl, setSourceUrl] = useState('https://lawyers.justia.com/lawyer/adam-steele-1675101');
  const [sourceType, setSourceType] = useState<'justia' | 'social_media'>('justia');
  const [isLoading, setIsLoading] = useState(false);
  const [isBatchLoading, setIsBatchLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [batchResult, setBatchResult] = useState<any>(null);
  const { toast } = useToast();

  const handleTestExtraction = async () => {
    if (!sourceUrl || !lawyerV2Id) {
      toast({
        title: "Missing Information",
        description: "Please provide both lawyer V2 ID and source URL",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      console.log('Testing photo extraction with V2 ID:', { lawyerV2Id, sourceUrl, sourceType });
      const extractionResult = await extractPhotoForLawyerV2(lawyerV2Id, sourceUrl, sourceType);
      
      setResult(extractionResult);
      
      if (extractionResult.success) {
        toast({
          title: "Photo Extraction Successful",
          description: "Photo URL has been extracted and stored. Check Find Lawyers page to see it in action!",
        });
      } else {
        toast({
          title: "Photo Extraction Failed",
          description: extractionResult.error || "No photo found",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Test extraction error:', error);
      toast({
        title: "Test Failed",
        description: "An error occurred during testing",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBatchExtraction = async () => {
    setIsBatchLoading(true);
    setBatchResult(null);

    try {
      console.log('Starting batch photo extraction for V2 lawyers...');
      const batchExtractionResult = await triggerBatchPhotoExtraction();
      
      setBatchResult(batchExtractionResult);
      
      if (batchExtractionResult.success) {
        toast({
          title: "Batch Extraction Started",
          description: "Photo extraction is running for all V2 lawyers",
        });
      } else {
        toast({
          title: "Batch Extraction Failed",
          description: batchExtractionResult.error || "Batch extraction failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Batch extraction error:', error);
      toast({
        title: "Batch Extraction Failed",
        description: "An error occurred during batch extraction",
        variant: "destructive",
      });
    } finally {
      setIsBatchLoading(false);
    }
  };

  const resetToAdamSteele = () => {
    setLawyerV2Id('0055f85d-485d-46cd-9db5-60b4d448f7f8');
    setSourceUrl('https://lawyers.justia.com/lawyer/adam-steele-1675101');
    setSourceType('justia');
    setResult(null);
  };

  const tryLinkedInFallback = () => {
    setSourceUrl('https://www.linkedin.com/in/adam-steele-attorney');
    setSourceType('social_media');
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Test Photo Extraction - Adam Steele</h1>
      
      <div className="space-y-6">
        {/* Quick Reset Options */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">🧪 Testing Adam Steele</h3>
          <p className="text-sm text-blue-800 mb-3">
            Pre-configured with Adam Steele's details for testing our photo extraction fixes.
          </p>
          <div className="flex gap-2">
            <Button onClick={resetToAdamSteele} variant="outline" size="sm">
              Reset to Justia URL
            </Button>
            <Button onClick={tryLinkedInFallback} variant="outline" size="sm">
              Try LinkedIn URL
            </Button>
          </div>
        </div>

        {/* Single extraction test */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Single Lawyer Test</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="lawyerV2Id">Lawyer V2 ID</Label>
              <Input
                id="lawyerV2Id"
                value={lawyerV2Id}
                onChange={(e) => setLawyerV2Id(e.target.value)}
                placeholder="Enter lawyer V2 ID from lawyers_v2 table"
              />
            </div>

            <div>
              <Label htmlFor="sourceUrl">Source URL</Label>
              <Input
                id="sourceUrl"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="Enter Justia profile URL or social media URL"
              />
            </div>

            <div>
              <Label htmlFor="sourceType">Source Type</Label>
              <select
                id="sourceType"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as 'justia' | 'social_media')}
                className="w-full p-2 border rounded"
              >
                <option value="justia">Justia Profile</option>
                <option value="social_media">Social Media</option>
              </select>
            </div>

            <Button 
              onClick={handleTestExtraction} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Extracting...' : 'Test Photo Extraction'}
            </Button>
          </div>
        </div>

        {/* Batch extraction */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Batch Extraction</h2>
          <p className="text-sm text-gray-600 mb-4">
            This will extract photos for all lawyers in the lawyers_v2 table that have Justia or social media URLs.
          </p>
          <Button 
            onClick={handleBatchExtraction} 
            disabled={isBatchLoading}
            className="w-full"
            variant="outline"
          >
            {isBatchLoading ? 'Running Batch Extraction...' : 'Start Batch Photo Extraction'}
          </Button>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-6 p-4 border rounded">
            <h3 className="font-semibold mb-2">Single Test Result:</h3>
            <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
            
            {result.success && result.photo_url && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Extracted Photo:</h4>
                <img 
                  src={result.photo_url} 
                  alt="Extracted lawyer photo" 
                  className="max-w-xs h-auto rounded"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling!.textContent = 'Failed to load image';
                  }}
                />
                <p className="text-sm text-gray-600 mt-2">{result.photo_url}</p>
                <div className="mt-3">
                  <Button asChild size="sm">
                    <a href="/find-lawyers" target="_blank" rel="noopener noreferrer">
                      Check Find Lawyers Page →
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {batchResult && (
          <div className="mt-6 p-4 border rounded">
            <h3 className="font-semibold mb-2">Batch Extraction Result:</h3>
            <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
              {JSON.stringify(batchResult, null, 2)}
            </pre>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-900 mb-2">📝 Testing Steps</h3>
          <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
            <li>Click "Test Photo Extraction" to extract Adam Steele's photo</li>
            <li>If successful, click "Check Find Lawyers Page" to see the photo in action</li>
            <li>Search for "Adam Steele" on the Find Lawyers page to verify the photo loads</li>
            <li>If the Justia extraction fails, try the LinkedIn fallback option</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default TestPhotoExtraction;
