import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Download, Eye, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface StateUploadRecord {
  id: string;
  state_code: string;
  total_records: number;
  processed_records: number;
  successful_inserts: number;
  duplicate_merges: number;
  errors: number;
  practice_areas_mapped: number;
  practice_areas_created: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  error_message?: string;
  error_details?: {
    total_errors: number;
    validation_errors: number;
    database_errors: number;
    duplicate_check_errors: number;
    practice_area_errors: number;
    sample_errors: Array<{
      record_index: number;
      error_type: string;
      error_message: string;
      sample_record?: any;
    }>;
    validation_summary?: {
      total_records: number;
      valid_records: number;
      missing_required_fields: number;
      invalid_emails: number;
      invalid_phone_numbers: number;
    };
  };
}

const UploadProgressDashboard = () => {
  const [uploads, setUploads] = useState<StateUploadRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedErrors, setExpandedErrors] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    fetchUploadProgress();
    
    // Set up real-time subscription for upload updates
    const subscription = supabase
      .channel('upload_progress')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'state_upload_tracking' },
        () => {
          fetchUploadProgress();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchUploadProgress = async () => {
    try {
      const { data, error } = await supabase
        .from('state_upload_tracking' as any)
        .select('*')
        .order('started_at', { ascending: false });

      if (error) {
        throw error;
      }

      setUploads((data as unknown as StateUploadRecord[]) || []);
    } catch (error) {
      console.error('Error fetching upload progress:', error);
      toast({
        title: "Error",
        description: "Failed to fetch upload progress",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, label: 'Pending' },
      processing: { variant: 'default' as const, label: 'Processing' },
      completed: { variant: 'default' as const, label: 'Completed' },
      failed: { variant: 'destructive' as const, label: 'Failed' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const calculateProgress = (upload: StateUploadRecord) => {
    if (upload.total_records === 0) return 0;
    return Math.round((upload.processed_records / upload.total_records) * 100);
  };

  const getTotalStats = () => {
    const totals = uploads.reduce((acc, upload) => ({
      states: acc.states + 1,
      totalRecords: acc.totalRecords + upload.total_records,
      successfulInserts: acc.successfulInserts + upload.successful_inserts,
      duplicateMerges: acc.duplicateMerges + upload.duplicate_merges,
      errors: acc.errors + upload.errors,
      practiceAreasMapped: acc.practiceAreasMapped + upload.practice_areas_mapped,
      practiceAreasCreated: acc.practiceAreasCreated + upload.practice_areas_created
    }), {
      states: 0,
      totalRecords: 0,
      successfulInserts: 0,
      duplicateMerges: 0,
      errors: 0,
      practiceAreasMapped: 0,
      practiceAreasCreated: 0
    });

    return totals;
  };

  const toggleErrorDetails = (uploadId: string) => {
    setExpandedErrors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(uploadId)) {
        newSet.delete(uploadId);
      } else {
        newSet.add(uploadId);
      }
      return newSet;
    });
  };

  const getErrorTypeColor = (errorType: string) => {
    switch (errorType) {
      case 'validation': return 'text-orange-600';
      case 'database': return 'text-red-600';
      case 'duplicate_check': return 'text-yellow-600';
      case 'practice_area': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const exportUploadSummary = () => {
    const summary = uploads.map(upload => ({
      state: upload.state_code,
      status: upload.status,
      total_records: upload.total_records,
      processed_records: upload.processed_records,
      successful_inserts: upload.successful_inserts,
      duplicate_merges: upload.duplicate_merges,
      errors: upload.errors,
      practice_areas_mapped: upload.practice_areas_mapped,
      practice_areas_created: upload.practice_areas_created,
      started_at: upload.started_at,
      completed_at: upload.completed_at,
      validation_errors: upload.error_details?.validation_errors || 0,
      database_errors: upload.error_details?.database_errors || 0,
      total_error_details: upload.error_details?.total_errors || 0
    }));

    const csv = [
      Object.keys(summary[0] || {}).join(','),
      ...summary.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upload_summary_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalStats = getTotalStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{totalStats.states}</div>
            <p className="text-xs text-muted-foreground">States Processed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{totalStats.totalRecords.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total Records</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{totalStats.successfulInserts.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">New Lawyers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{totalStats.practiceAreasMapped.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Practice Areas Mapped</p>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Upload Progress by State</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchUploadProgress}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={exportUploadSummary}
            disabled={uploads.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Summary
          </Button>
        </div>
      </div>

      {/* Upload Progress Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {uploads.map((upload) => (
          <Card key={upload.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{upload.state_code}</CardTitle>
                  <CardDescription>
                    Started: {new Date(upload.started_at).toLocaleDateString()}
                  </CardDescription>
                </div>
                {getStatusBadge(upload.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{calculateProgress(upload)}%</span>
                </div>
                <Progress value={calculateProgress(upload)} />
                <div className="text-xs text-muted-foreground">
                  {upload.processed_records.toLocaleString()} / {upload.total_records.toLocaleString()} records
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">New:</span>
                    <span className="font-medium">{upload.successful_inserts.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Merged:</span>
                    <span className="font-medium">{upload.duplicate_merges.toLocaleString()}</span>
                  </div>
                  {upload.errors > 0 && (
                    <div className="flex justify-between">
                      <span className="text-destructive">Errors:</span>
                      <span className="font-medium text-destructive">{upload.errors.toLocaleString()}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Areas Mapped:</span>
                    <span className="font-medium">{upload.practice_areas_mapped.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Areas Created:</span>
                    <span className="font-medium">{upload.practice_areas_created.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {upload.completed_at && (
                <div className="text-xs text-muted-foreground">
                  Completed: {new Date(upload.completed_at).toLocaleString()}
                </div>
              )}

              {upload.error_message && (
                <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
                  {upload.error_message}
                </div>
              )}

              {/* Enhanced Error Details */}
              {upload.error_details && upload.error_details.total_errors > 0 && (
                <div className="border border-orange-200 bg-orange-50 rounded-lg p-3">
                  <div 
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => toggleErrorDetails(upload.id)}
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-800">
                        {upload.error_details.total_errors} Error{upload.error_details.total_errors !== 1 ? 's' : ''} Detected
                      </span>
                    </div>
                    {expandedErrors.has(upload.id) ? 
                      <ChevronUp className="h-4 w-4 text-orange-600" /> : 
                      <ChevronDown className="h-4 w-4 text-orange-600" />
                    }
                  </div>
                  
                  {expandedErrors.has(upload.id) && (
                    <div className="mt-3 space-y-3">
                      {/* Error Type Breakdown */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {upload.error_details.validation_errors > 0 && (
                          <div className="flex justify-between">
                            <span className="text-orange-600">Validation:</span>
                            <span className="font-medium">{upload.error_details.validation_errors}</span>
                          </div>
                        )}
                        {upload.error_details.database_errors > 0 && (
                          <div className="flex justify-between">
                            <span className="text-red-600">Database:</span>
                            <span className="font-medium">{upload.error_details.database_errors}</span>
                          </div>
                        )}
                        {upload.error_details.duplicate_check_errors > 0 && (
                          <div className="flex justify-between">
                            <span className="text-yellow-600">Duplicate Check:</span>
                            <span className="font-medium">{upload.error_details.duplicate_check_errors}</span>
                          </div>
                        )}
                        {upload.error_details.practice_area_errors > 0 && (
                          <div className="flex justify-between">
                            <span className="text-blue-600">Practice Areas:</span>
                            <span className="font-medium">{upload.error_details.practice_area_errors}</span>
                          </div>
                        )}
                      </div>

                      {/* CSV Analysis Summary */}
                      {upload.error_details.validation_summary && (
                        <div className="bg-white rounded p-2 text-xs space-y-1">
                          <div className="font-medium text-gray-700">CSV Analysis:</div>
                          <div className="grid grid-cols-2 gap-1 text-gray-600">
                            <div>Total: {upload.error_details.validation_summary.total_records}</div>
                            <div>Valid: {upload.error_details.validation_summary.valid_records}</div>
                            <div>Missing Fields: {upload.error_details.validation_summary.missing_required_fields}</div>
                            <div>Invalid Emails: {upload.error_details.validation_summary.invalid_emails}</div>
                            <div>Invalid Phones: {upload.error_details.validation_summary.invalid_phone_numbers}</div>
                          </div>
                        </div>
                      )}

                      {/* Sample Errors */}
                      {upload.error_details.sample_errors && upload.error_details.sample_errors.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-gray-700">Sample Errors:</div>
                          <div className="max-h-40 overflow-y-auto space-y-1">
                            {upload.error_details.sample_errors.slice(0, 3).map((error, idx) => (
                              <div key={idx} className="bg-white rounded p-2 text-xs border">
                                <div className={`font-medium ${getErrorTypeColor(error.error_type)}`}>
                                  Row {error.record_index + 1}: {error.error_type}
                                </div>
                                <div className="text-gray-600 mt-1">{error.error_message}</div>
                                {error.sample_record && (
                                  <div className="mt-1 text-gray-500 text-xs">
                                    Sample: {Object.entries(error.sample_record)
                                      .filter(([_, value]) => value)
                                      .map(([key, value]) => `${key}: ${value}`)
                                      .join(', ')
                                      .slice(0, 80)}...
                                  </div>
                                )}
                              </div>
                            ))}
                            {upload.error_details.sample_errors.length > 3 && (
                              <div className="text-xs text-gray-500 text-center">
                                ...and {upload.error_details.sample_errors.length - 3} more errors
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {uploads.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No uploads found</h3>
            <p className="text-muted-foreground">Upload some CSV files to see progress here.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UploadProgressDashboard;