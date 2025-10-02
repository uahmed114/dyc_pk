import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { usePhotoExtraction } from '@/hooks/use-photo-extraction';

export const PhotoExtractionPanel = () => {
  const [lawyerId, setLawyerId] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceType, setSourceType] = useState('justia');
  
  const { isExtracting, results, extractPhoto, triggerBatch } = usePhotoExtraction();

  const handleSingleExtraction = async () => {
    if (!lawyerId || !sourceUrl) {
      toast.error('Please provide both lawyer ID and source URL');
      return;
    }

    try {
      const result = await extractPhoto(lawyerId, sourceUrl, sourceType as 'justia' | 'social_media');
      if (result.success) {
        toast.success('Photo extracted successfully');
      } else {
        toast.error(result.error || 'Photo extraction failed');
      }
    } catch (error) {
      toast.error('Photo extraction failed: ' + (error as Error).message);
    }
  };

  const handleBatchExtraction = async () => {
    try {
      const result = await triggerBatch();
      if (result.success) {
        toast.success('Batch photo extraction started');
      } else {
        toast.error(result.error || 'Batch extraction failed');
      }
    } catch (error) {
      toast.error('Batch extraction failed: ' + (error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Single Photo Extraction */}
      <Card>
        <CardHeader>
          <CardTitle>Single Photo Extraction</CardTitle>
          <CardDescription>Extract profile photo for a specific lawyer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="photoLawyerId">Lawyer ID</Label>
              <Input
                id="photoLawyerId"
                value={lawyerId}
                onChange={(e) => setLawyerId(e.target.value)}
                placeholder="Enter lawyer ID"
              />
            </div>
            <div>
              <Label htmlFor="photoSourceUrl">Source URL</Label>
              <Input
                id="photoSourceUrl"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://example.com/lawyer-profile"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="photoSourceType">Source Type</Label>
            <select
              id="photoSourceType"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="justia">Justia</option>
              <option value="social_media">Social Media</option>
            </select>
          </div>

          <Button 
            onClick={handleSingleExtraction}
            disabled={isExtracting || !lawyerId || !sourceUrl}
            className="w-full"
          >
            {isExtracting ? 'Extracting...' : 'Extract Photo'}
          </Button>
        </CardContent>
      </Card>

      {/* Batch Photo Extraction */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Photo Extraction</CardTitle>
          <CardDescription>Extract photos for all lawyers with missing profile images</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleBatchExtraction}
            disabled={isExtracting}
            variant="secondary"
            className="w-full"
          >
            {isExtracting ? 'Processing...' : 'Start Batch Photo Extraction'}
          </Button>
        </CardContent>
      </Card>

      {/* Recent Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Photo Extraction Results</CardTitle>
            <CardDescription>Latest photo extraction results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {results.slice(0, 10).map((result, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{result.lawyer_v2_id}</p>
                    <p className="text-sm text-muted-foreground">{result.source}</p>
                  </div>
                  <Badge variant={result.success ? "default" : "destructive"}>
                    {result.success ? 'Success' : 'Failed'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};