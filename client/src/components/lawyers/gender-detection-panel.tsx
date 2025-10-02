import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useGenderDetection } from '@/hooks/use-gender-detection';

export const GenderDetectionPanel = () => {
  const {
    isProcessing,
    results,
    stats,
    processBatch,
    processAll
  } = useGenderDetection();

  const handleProcessBatch = async () => {
    try {
      await processBatch();
      toast.success('Batch gender detection completed');
    } catch (error) {
      toast.error('Batch processing failed: ' + (error as Error).message);
    }
  };

  const handleProcessAll = async () => {
    try {
      await processAll();
      toast.success('All lawyers processed for gender detection');
    } catch (error) {
      toast.error('Processing failed: ' + (error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Gender Detection Statistics</CardTitle>
          <CardDescription>Overview of lawyer gender detection progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.withGender}</p>
              <p className="text-sm text-muted-foreground">With Gender</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.withoutGender}</p>
              <p className="text-sm text-muted-foreground">Without Gender</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.male}</p>
              <p className="text-sm text-muted-foreground">Male</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-pink-600">{stats.female}</p>
              <p className="text-sm text-muted-foreground">Female</p>
            </div>
          </div>
          <Progress value={stats.percentageComplete} className="w-full" />
          <p className="text-center text-sm text-muted-foreground mt-2">
            {stats.percentageComplete}% Complete
          </p>
        </CardContent>
      </Card>

      {/* Processing Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Gender Detection Processing</CardTitle>
          <CardDescription>Process lawyers for automatic gender detection</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={handleProcessBatch}
              disabled={isProcessing}
              variant="outline"
            >
              {isProcessing ? 'Processing...' : 'Process Batch (50 lawyers)'}
            </Button>
            <Button 
              onClick={handleProcessAll}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Process All Lawyers'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Detection Results</CardTitle>
            <CardDescription>Latest gender detection results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {results.slice(0, 10).map((result, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{result.lawyer_id}</p>
                    <p className="text-sm text-muted-foreground">{result.source}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={result.gender ? "default" : "secondary"}>
                      {result.gender || 'Unknown'}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {Math.round(result.confidence * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GenderDetectionPanel;