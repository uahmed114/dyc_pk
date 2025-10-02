import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useMultiPlatformExtraction } from '@/hooks/use-multi-platform-extraction';

export const MultiPlatformExtractionPanel = () => {
  const [selectedLawyerId, setSelectedLawyerId] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['justia', 'linkedin']);
  
  const { isExtracting, extractionResults, extractFromAllPlatforms } = useMultiPlatformExtraction();

  const platforms = [
    { id: 'justia', name: 'Justia', description: 'Legal directory' },
    { id: 'linkedin', name: 'LinkedIn', description: 'Professional network' },
    { id: 'avvo', name: 'Avvo', description: 'Legal services' },
    { id: 'facebook', name: 'Facebook', description: 'Social media' },
    { id: 'twitter', name: 'Twitter', description: 'Social media' }
  ];

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleExtractFromPlatforms = async () => {
    if (!selectedLawyerId) {
      toast.error('Please provide a lawyer ID');
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast.error('Please select at least one platform');
      return;
    }

    try {
      await extractFromAllPlatforms(selectedLawyerId, selectedPlatforms);
      toast.success('Multi-platform extraction completed');
    } catch (error) {
      toast.error('Multi-platform extraction failed: ' + (error as Error).message);
    }
  };

  const handleBatchExtraction = async () => {
    try {
      await extractFromAllPlatforms('', selectedPlatforms);
      toast.success('Batch multi-platform extraction started');
    } catch (error) {
      toast.error('Batch extraction failed: ' + (error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Platform Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Multi-Platform Bio Extraction</CardTitle>
          <CardDescription>Extract bio data from multiple platforms for comprehensive lawyer profiles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="multiLawyerId">Lawyer ID (optional - leave empty for batch)</Label>
            <Input
              id="multiLawyerId"
              value={selectedLawyerId}
              onChange={(e) => setSelectedLawyerId(e.target.value)}
              placeholder="Enter specific lawyer ID or leave empty for batch processing"
            />
          </div>

          <div>
            <Label className="text-base font-medium">Select Platforms</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
              {platforms.map((platform) => (
                <div key={platform.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={platform.id}
                    checked={selectedPlatforms.includes(platform.id)}
                    onCheckedChange={() => handlePlatformToggle(platform.id)}
                  />
                  <div className="flex-1">
                    <Label htmlFor={platform.id} className="font-medium">
                      {platform.name}
                    </Label>
                    <p className="text-sm text-muted-foreground">{platform.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={handleExtractFromPlatforms}
              disabled={isExtracting || selectedPlatforms.length === 0}
              className="w-full"
            >
              {isExtracting ? 'Extracting...' : selectedLawyerId ? 'Extract for Lawyer' : 'Start Batch Extraction'}
            </Button>
            <Button 
              onClick={handleBatchExtraction}
              disabled={isExtracting || selectedPlatforms.length === 0}
              variant="secondary"
              className="w-full"
            >
              {isExtracting ? 'Processing...' : 'Batch Extract All Lawyers'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress and Results */}
      {isExtracting && (
        <Card>
          <CardHeader>
            <CardTitle>Extraction Progress</CardTitle>
            <CardDescription>Multi-platform extraction in progress</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={33} className="w-full" />
            <p className="text-center text-sm text-muted-foreground mt-2">
              Processing selected platforms...
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Results */}
      {extractionResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Multi-Platform Results</CardTitle>
            <CardDescription>Latest extraction results from all platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {extractionResults.slice(0, 10).map((result, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{result.lawyer_id}</h4>
                    <Badge variant={result.success ? "default" : "destructive"}>
                      {result.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>Platform: {result.source_type}</p>
                    {result.extracted_data && (
                      <p>Data extracted: {Object.keys(result.extracted_data).length} fields</p>
                    )}
                    {result.error && (
                      <p className="text-destructive">Error: {result.error}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Platform Coverage Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Coverage</CardTitle>
          <CardDescription>Overview of data availability across platforms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {platforms.map((platform) => (
              <div key={platform.id} className="text-center">
                <p className="text-2xl font-bold text-primary">-</p>
                <p className="text-sm text-muted-foreground">{platform.name}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};