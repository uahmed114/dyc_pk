import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle, Play, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { extractAndConnectLawyersPracticeAreas, getPracticeAreaStats } from '@/services/lawyers/lawyersTablePracticeAreaService';
import { supabase } from '@/integrations/supabase/client';

interface ExtractionStats {
  processed: number;
  connected: number;
  errors: string[];
  practice_areas_created: number;
}

export const LawyersTableExtractionPanel = () => {
  const [isExtracting, setIsExtracting] = useState(false);
  const [stats, setStats] = useState<ExtractionStats | null>(null);
  const [practiceAreaStats, setPracticeAreaStats] = useState<any[]>([]);
  const { toast } = useToast();

  const handleExtractPracticeAreas = async () => {
    setIsExtracting(true);
    setStats(null);
    
    try {
      // Check admin status first
      const { data: roleData } = await supabase.rpc('get_current_user_role');
      console.log('User role before extraction:', roleData);
      
      if (roleData !== 'admin') {
        toast({
          title: "Access Denied",
          description: `Admin privileges required. Current role: ${roleData}`,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Starting Extraction",
        description: "Processing lawyers from the lawyers table...",
      });

      const result = await extractAndConnectLawyersPracticeAreas();
      setStats(result);

      if (result.errors.length > 0) {
        toast({
          title: "Extraction Completed with Errors",
          description: `${result.connected} connections created, but ${result.errors.length} errors occurred.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Extraction Successful",
          description: `Created ${result.connected} practice area connections for ${result.processed} lawyers.`,
        });
      }

      // Refresh practice area stats
      await loadPracticeAreaStats();
      
    } catch (error) {
      console.error('Extraction error:', error);
      toast({
        title: "Extraction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const loadPracticeAreaStats = async () => {
    try {
      const { stats, error } = await getPracticeAreaStats();
      if (error) {
        console.error('Error loading practice area stats:', error);
      } else {
        setPracticeAreaStats(stats);
      }
    } catch (error) {
      console.error('Error loading practice area stats:', error);
    }
  };

  React.useEffect(() => {
    loadPracticeAreaStats();
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Play className="h-5 w-5" />
          Lawyers Table Practice Area Extraction
        </CardTitle>
        <CardDescription>
          Extract practice areas from the lawyers table and create connections to the practice_areas table.
          This will analyze all 858 lawyers' practice area fields and bio text.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Extraction Controls */}
        <div className="flex gap-4">
          <Button
            onClick={handleExtractPracticeAreas}
            disabled={isExtracting}
            className="flex items-center gap-2"
          >
            {isExtracting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {isExtracting ? "Extracting..." : "Start Extraction"}
          </Button>
          
          <Button
            variant="outline"
            onClick={loadPracticeAreaStats}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Stats
          </Button>
        </div>

        {/* Progress */}
        {isExtracting && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Processing lawyers...</span>
              <span>This may take a few minutes</span>
            </div>
            <Progress value={undefined} className="h-2" />
          </div>
        )}

        {/* Results */}
        {stats && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.processed}</div>
                <div className="text-sm text-blue-600">Lawyers Processed</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.connected}</div>
                <div className="text-sm text-green-600">Connections Created</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{stats.practice_areas_created}</div>
                <div className="text-sm text-purple-600">New Practice Areas</div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{stats.errors.length}</div>
                <div className="text-sm text-red-600">Errors</div>
              </div>
            </div>

            {stats.errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="font-semibold mb-2">Extraction Errors:</div>
                  <ul className="list-disc list-inside space-y-1">
                    {stats.errors.slice(0, 5).map((error, index) => (
                      <li key={index} className="text-sm">{error}</li>
                    ))}
                    {stats.errors.length > 5 && (
                      <li className="text-sm font-medium">
                        ... and {stats.errors.length - 5} more errors
                      </li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Practice Area Stats */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Practice Area Statistics</h3>
            <span className="text-sm text-muted-foreground">
              {practiceAreaStats.length} practice areas
            </span>
          </div>
          
          {practiceAreaStats.length > 0 ? (
            <div className="grid gap-2 max-h-60 overflow-y-auto">
              {practiceAreaStats
                .sort((a, b) => b.count - a.count)
                .slice(0, 20)
                .map((area) => (
                  <div key={area.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="font-medium">{area.name}</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                      {area.count} lawyers
                    </span>
                  </div>
                ))}
              {practiceAreaStats.length > 20 && (
                <div className="text-center text-sm text-muted-foreground p-2">
                  ... and {practiceAreaStats.length - 20} more practice areas
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No practice area statistics available. Run the extraction to generate connections.
            </div>
          )}
        </div>

        {/* Instructions */}
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-semibold mb-2">How this works:</div>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Analyzes all practice area fields (practice_areas_1 through practice_areas_11) from the lawyers table</li>
              <li>Also extracts practice areas from professional_statement and specialization fields</li>
              <li>Cleans and standardizes practice area names using the text cleaning service</li>
              <li>Creates new practice areas if they don't exist in the practice_areas table</li>
              <li>Establishes connections in the lawyers_practice_areas table</li>
              <li>Each lawyer can be connected to multiple practice areas with confidence scores</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};