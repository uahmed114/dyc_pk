
import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

interface ExtractionProgressPanelProps {
  isProcessing: boolean;
  isExtracting: boolean;
  processedCount: number;
  totalCount: number;
  skippedCount: number;
  processingRate: number;
  startTime: Date | null;
}

export const ExtractionProgressPanel: React.FC<ExtractionProgressPanelProps> = ({
  isProcessing,
  isExtracting,
  processedCount,
  totalCount,
  skippedCount,
  processingRate,
  startTime
}) => {
  const getEstimatedTimeRemaining = () => {
    if (!startTime || processedCount === 0) return null;
    
    const elapsed = (new Date().getTime() - startTime.getTime()) / 1000; // seconds
    const rate = processedCount / elapsed; // results per second
    const remaining = totalCount - processedCount;
    const estimatedSeconds = remaining / rate;
    
    if (estimatedSeconds < 60) return `${Math.round(estimatedSeconds)}s`;
    if (estimatedSeconds < 3600) return `${Math.round(estimatedSeconds / 60)}m`;
    return `${Math.round(estimatedSeconds / 3600)}h`;
  };

  if (!isProcessing && !isExtracting) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-lg font-medium">
          {isProcessing ? 'Processing optimized batch extraction...' : 'Extracting data from multiple platforms...'}
        </p>
        {isProcessing && (
          <div className="space-y-3 mt-4">
            <div className="flex justify-center items-center gap-6 text-sm text-gray-600">
              <span>Progress: {processedCount}/{totalCount} processed</span>
              {skippedCount > 0 && <span>Skipped: {skippedCount} duplicates</span>}
              {processingRate > 0 && <span>Rate: {processingRate}/min</span>}
              {getEstimatedTimeRemaining() && (
                <span>ETA: {getEstimatedTimeRemaining()}</span>
              )}
            </div>
            <Progress 
              value={totalCount > 0 ? (processedCount / totalCount) * 100 : 0} 
              className="w-full max-w-md mx-auto"
            />
            <div className="text-xs text-gray-500">
              Concurrent processing with duplicate detection active
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
