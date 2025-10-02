import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { useBioExtraction } from '@/hooks/use-bio-extraction';

export const BioExtractionPanel = () => {
  const [selectedLawyerId, setSelectedLawyerId] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceType, setSourceType] = useState('justia');
  
  const {
    lawyers,
    isLoading,
    extractionResults,
    handleExtractBio,
    handleBatchExtract,
    stats
  } = useBioExtraction();

  const handleSingleExtraction = async () => {
    if (!selectedLawyerId || !sourceUrl) {
      toast.error('Please provide both lawyer ID and source URL');
      return;
    }

    try {
      await handleExtractBio(selectedLawyerId, sourceUrl, sourceType);
      toast.success('Bio extraction completed successfully');
    } catch (error) {
      toast.error('Bio extraction failed: ' + (error as Error).message);
    }
  };

  const handleBatchExtractionClick = async () => {
    try {
      await handleBatchExtract();
      toast.success('Batch extraction completed');
    } catch (error) {
      toast.error('Batch extraction failed: ' + (error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Bio Extraction Statistics</CardTitle>
          <CardDescription>Overview of lawyer bio data extraction progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Lawyers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.extracted}</p>
              <p className="text-sm text-muted-foreground">Extracted</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.remaining}</p>
              <p className="text-sm text-muted-foreground">Remaining</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.percentage}%</p>
              <p className="text-sm text-muted-foreground">Complete</p>
            </div>
          </div>
          <Progress value={stats.percentage} className="w-full" />
        </CardContent>
      </Card>

      {/* Single Extraction */}
      <Card>
        <CardHeader>
          <CardTitle>Single Lawyer Bio Extraction</CardTitle>
          <CardDescription>Extract bio data for a specific lawyer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="lawyerId">Lawyer ID</Label>
              <Input
                id="lawyerId"
                value={selectedLawyerId}
                onChange={(e) => setSelectedLawyerId(e.target.value)}
                placeholder="Enter lawyer ID or name"
              />
            </div>
            <div>
              <Label htmlFor="sourceUrl">Source URL</Label>
              <Input
                id="sourceUrl"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://example.com/lawyer-profile"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="sourceType">Source Type</Label>
            <select
              id="sourceType"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="justia">Justia</option>
              <option value="linkedin">LinkedIn</option>
              <option value="avvo">Avvo</option>
              <option value="facebook">Facebook</option>
              <option value="twitter">Twitter</option>
            </select>
          </div>

          <Button 
            onClick={handleSingleExtraction}
            disabled={isLoading || !selectedLawyerId || !sourceUrl}
            className="w-full"
          >
            {isLoading ? 'Extracting...' : 'Extract Bio Data'}
          </Button>
        </CardContent>
      </Card>

      {/* Batch Extraction */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Bio Extraction</CardTitle>
          <CardDescription>Extract bio data for all lawyers from available sources</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleBatchExtractionClick}
            disabled={isLoading}
            variant="secondary"
            className="w-full"
          >
            {isLoading ? 'Processing Batch...' : 'Start Batch Extraction'}
          </Button>
        </CardContent>
      </Card>

      {/* Recent Results */}
      {extractionResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Extraction Results</CardTitle>
            <CardDescription>Latest bio extraction results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {extractionResults.slice(0, 10).map((result, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{result.lawyer_id}</p>
                    <p className="text-sm text-muted-foreground">{result.source_type}</p>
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