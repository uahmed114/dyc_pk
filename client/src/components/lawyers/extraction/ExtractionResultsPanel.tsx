
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { ExtractionStatsCard } from './ExtractionStatsCard';

interface ExtractionResultsPanelProps {
  testResults: any[];
  extractionResults: any[];
}

export const ExtractionResultsPanel: React.FC<ExtractionResultsPanelProps> = ({
  testResults,
  extractionResults
}) => {
  const results = testResults.length > 0 ? testResults : extractionResults;

  if (results.length === 0) {
    return null;
  }

  const getStatusIcon = (success: boolean, error: string | null, skipped?: boolean) => {
    if (skipped) return <AlertCircle className="h-4 w-4 text-orange-500" />;
    if (success) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (error) return <XCircle className="h-4 w-4 text-red-500" />;
    return <AlertCircle className="h-4 w-4 text-yellow-500" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Extraction Results</h3>
        {results.length > 100 && (
          <Button variant="outline" size="sm">
            Export Results
          </Button>
        )}
      </div>
      
      {/* Enhanced Summary Statistics */}
      <ExtractionStatsCard results={results} />
      
      {/* Results List - Show only first 50 if more than 50 results */}
      <div className="grid gap-4 max-h-96 overflow-y-auto">
        {results.slice(0, 50).map((result, index) => (
          <div key={index} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {getStatusIcon(result.success, result.error, result.skipped)}
                <span className="font-medium">Lawyer {result.lawyer_id.slice(0, 8)}...</span>
                <Badge variant="outline">{result.source_type}</Badge>
              </div>
              <Badge className={
                result.skipped 
                  ? 'bg-orange-100 text-orange-800'
                  : result.success 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }>
                {result.skipped ? 'Skipped' : result.success ? 'Success' : 'Failed'}
              </Badge>
            </div>
            
            {result.error && (
              <p className="text-sm text-red-600 mb-2">Error: {result.error}</p>
            )}
            
            {result.skipped && (
              <p className="text-sm text-orange-600 mb-2">Already processed - skipped duplicate</p>
            )}
            
            {result.success && result.data && (
              <div className="text-sm space-y-1">
                <p><strong>Practice Areas:</strong> {result.data.practice_areas?.length || 0}</p>
                <p><strong>Bio Length:</strong> {result.data.bio_text?.length || 0} characters</p>
                <p><strong>Education:</strong> {result.data.education?.length || 0} entries</p>
                <p><strong>Work History:</strong> {result.data.work_history?.length || 0} entries</p>
                <p><strong>Confidence Score:</strong> {(result.data.confidence_score * 100).toFixed(1)}%</p>
              </div>
            )}
          </div>
        ))}
        
        {results.length > 50 && (
          <div className="text-center py-4 text-gray-600">
            Showing first 50 of {results.length} results
          </div>
        )}
      </div>
    </div>
  );
};
