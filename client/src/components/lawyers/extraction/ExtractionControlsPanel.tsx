
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, Zap, Pause } from 'lucide-react';

interface ExtractionControlsPanelProps {
  batchSize: number;
  setBatchSize: (size: number) => void;
  isProcessing: boolean;
  isExtracting: boolean;
  onTestExtraction: () => void;
  onBatchExtraction: () => void;
  onPauseExtraction: () => void;
}

const presetSizes = [25, 50, 100, 250, 500, 1000];

const getOptimizedEstimate = (size: number) => {
  return Math.round(size * 0.8 / 60);
};

export const ExtractionControlsPanel: React.FC<ExtractionControlsPanelProps> = ({
  batchSize,
  setBatchSize,
  isProcessing,
  isExtracting,
  onTestExtraction,
  onBatchExtraction,
  onPauseExtraction
}) => {
  return (
    <div className="space-y-6">
      {/* Performance Notice */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">🚀 Performance Optimizations Active</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Duplicate detection - skips already processed lawyers</li>
          <li>• Concurrent processing - handles 5 lawyers simultaneously</li>
          <li>• Smart rate limiting - reduced delays for faster processing</li>
          <li>• Platform prioritization - focuses on high-value sources first</li>
        </ul>
      </div>

      {/* Batch Size Configuration */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <label htmlFor="batchSize" className="font-medium">Batch Size:</label>
          <Input
            id="batchSize"
            type="number"
            value={batchSize}
            onChange={(e) => setBatchSize(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            max="5000"
            className="w-32"
            disabled={isProcessing || isExtracting}
          />
          <span className="text-sm text-gray-600">lawyers to process</span>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <span className="text-sm text-gray-600 self-center">Quick select:</span>
          {presetSizes.map(size => (
            <Button
              key={size}
              variant="outline"
              size="sm"
              onClick={() => setBatchSize(size)}
              disabled={isProcessing || isExtracting}
              className="text-xs"
            >
              {size}
            </Button>
          ))}
        </div>
        
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            ⚡ Optimized processing time: ~{getOptimizedEstimate(batchSize)} minutes
            {batchSize > 100 && (
              <span className="block mt-1">
                (Previous estimate would have been ~{Math.round(batchSize * 3.6 / 60)} minutes - 
                <strong className="text-green-900"> {Math.round((batchSize * 3.6 / 60) / getOptimizedEstimate(batchSize))}x faster!</strong>)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-4">
        <Button 
          onClick={onTestExtraction}
          disabled={isExtracting || isProcessing}
          className="flex items-center gap-2"
        >
          {isExtracting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Test Single Lawyer (All Platforms)
        </Button>
        
        <Button 
          onClick={onBatchExtraction}
          disabled={isExtracting || isProcessing}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isProcessing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Zap className="h-4 w-4" />
          )}
          Run Optimized Batch ({batchSize} Lawyers)
        </Button>
        
        {isProcessing && (
          <Button 
            onClick={onPauseExtraction}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <Pause className="h-4 w-4" />
            Pause
          </Button>
        )}
      </div>
    </div>
  );
};
