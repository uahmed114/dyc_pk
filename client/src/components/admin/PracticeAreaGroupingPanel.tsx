import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  PracticeAreaGroupingService, 
  type GroupingSuggestion, 
  type PracticeAreaMapping 
} from '@/services/lawyers/practiceAreaGroupingService';
import { Loader2, CheckCircle2, XCircle, RefreshCw, Zap, BarChart3 } from 'lucide-react';

export const PracticeAreaGroupingPanel = () => {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<GroupingSuggestion[]>([]);
  const [existingMappings, setExistingMappings] = useState<PracticeAreaMapping[]>([]);
  const [stats, setStats] = useState({
    total_practice_areas: 0,
    mapped_practice_areas: 0,
    unmapped_practice_areas: 0,
    total_standardized_areas: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [suggestionData, mappingData, statsData] = await Promise.all([
        PracticeAreaGroupingService.generateMappingSuggestions(),
        PracticeAreaGroupingService.getExistingMappings(),
        PracticeAreaGroupingService.getMappingStats()
      ]);

      setSuggestions(suggestionData);
      setExistingMappings(mappingData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load practice area data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateSuggestions = async () => {
    setIsGenerating(true);
    try {
      const newSuggestions = await PracticeAreaGroupingService.generateMappingSuggestions();
      setSuggestions(newSuggestions);
      toast({
        title: "Suggestions Generated",
        description: `Found ${newSuggestions.length} potential mappings`,
      });
    } catch (error) {
      console.error('Error generating suggestions:', error);
      toast({
        title: "Error",
        description: "Failed to generate mapping suggestions",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const applyMapping = async (suggestion: GroupingSuggestion) => {
    try {
      const success = await PracticeAreaGroupingService.applyMapping(
        suggestion.original_practice_area_id,
        suggestion.suggested_standardized_id,
        suggestion.mapping_type,
        suggestion.confidence_score
      );

      if (success) {
        // Remove from suggestions and add to mappings
        setSuggestions(prev => prev.filter(s => s.original_practice_area_id !== suggestion.original_practice_area_id));
        await loadData(); // Refresh data
        toast({
          title: "Mapping Applied",
          description: `"${suggestion.original_name}" mapped to "${suggestion.suggested_standardized_name}"`,
        });
      }
    } catch (error) {
      console.error('Error applying mapping:', error);
      toast({
        title: "Error",
        description: "Failed to apply mapping",
        variant: "destructive",
      });
    }
  };

  const bulkApplyHighConfidence = async () => {
    setIsApplying(true);
    try {
      const highConfidenceSuggestions = suggestions.filter(s => s.confidence_score >= 0.8);
      const result = await PracticeAreaGroupingService.bulkApplyMappings(highConfidenceSuggestions);
      
      await loadData(); // Refresh data
      toast({
        title: "Bulk Mapping Complete",
        description: `Applied ${result.success} mappings, ${result.failed} failed`,
      });
    } catch (error) {
      console.error('Error bulk applying mappings:', error);
      toast({
        title: "Error",
        description: "Failed to bulk apply mappings",
        variant: "destructive",
      });
    } finally {
      setIsApplying(false);
    }
  };

  const getConfidenceBadgeVariant = (score: number) => {
    if (score >= 0.9) return 'default';
    if (score >= 0.7) return 'secondary';
    return 'outline';
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return 'text-green-600';
    if (score >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span>Loading practice area data...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Practice Areas</p>
                <p className="text-2xl font-bold">{stats.total_practice_areas}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm font-medium">Mapped</p>
                <p className="text-2xl font-bold">{stats.mapped_practice_areas}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm font-medium">Unmapped</p>
                <p className="text-2xl font-bold">{stats.unmapped_practice_areas}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Standardized Areas</p>
                <p className="text-2xl font-bold">{stats.total_standardized_areas}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Mapping Progress</span>
              <span>{Math.round((stats.mapped_practice_areas / stats.total_practice_areas) * 100)}%</span>
            </div>
            <Progress 
              value={(stats.mapped_practice_areas / stats.total_practice_areas) * 100} 
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="suggestions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="suggestions">Mapping Suggestions</TabsTrigger>
          <TabsTrigger value="existing">Existing Mappings</TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI-Generated Mapping Suggestions</CardTitle>
              <CardDescription>
                Intelligent suggestions for mapping existing practice areas to standardized categories
              </CardDescription>
              <div className="flex gap-2">
                <Button onClick={generateSuggestions} disabled={isGenerating}>
                  {isGenerating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Regenerate Suggestions
                </Button>
                {suggestions.filter(s => s.confidence_score >= 0.8).length > 0 && (
                  <Button onClick={bulkApplyHighConfidence} disabled={isApplying} variant="outline">
                    {isApplying ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                    Apply High Confidence ({suggestions.filter(s => s.confidence_score >= 0.8).length})
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {suggestions.length === 0 ? (
                <Alert>
                  <AlertDescription>
                    No mapping suggestions available. All practice areas may already be mapped.
                  </AlertDescription>
                </Alert>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-3">
                    {suggestions.map((suggestion, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">Original:</span>
                              <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                                {suggestion.original_name}
                              </code>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">Suggested:</span>
                              <code className="bg-blue-50 px-2 py-1 rounded text-sm">
                                {suggestion.suggested_standardized_name}
                              </code>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getConfidenceBadgeVariant(suggestion.confidence_score)}>
                              <span className={getConfidenceColor(suggestion.confidence_score)}>
                                {(suggestion.confidence_score * 100).toFixed(0)}%
                              </span>
                            </Badge>
                            <Badge variant="outline">
                              {suggestion.mapping_type.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{suggestion.reason}</span>
                          <Button 
                            size="sm" 
                            onClick={() => applyMapping(suggestion)}
                            disabled={isApplying}
                          >
                            Apply Mapping
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="existing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Existing Mappings</CardTitle>
              <CardDescription>
                View and manage existing practice area mappings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {existingMappings.length === 0 ? (
                <Alert>
                  <AlertDescription>
                    No existing mappings found. Generate and apply suggestions to create mappings.
                  </AlertDescription>
                </Alert>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-3">
                    {existingMappings.map((mapping, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">Original:</span>
                              <span className="text-sm">{mapping.original_name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">Mapped to:</span>
                              <span className="text-sm font-medium text-blue-600">
                                {mapping.standardized_name}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">
                              {(mapping.confidence_score * 100).toFixed(0)}%
                            </Badge>
                            <Badge variant="secondary">
                              {mapping.mapping_type.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};