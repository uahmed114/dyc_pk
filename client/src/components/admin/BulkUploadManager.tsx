import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UploadProgress {
  state_code: string;
  total_records: number;
  processed_records: number;
  successful_inserts: number;
  duplicate_merges: number;
  errors: number;
  practice_areas_mapped: number;
  practice_areas_created: number;
}

interface ErrorDetail {
  record_index: number;
  error_type: 'validation' | 'duplicate_check' | 'database' | 'practice_area';
  error_message: string;
  field_errors?: { [field: string]: string };
  sample_record?: any;
}

interface ErrorSummary {
  total_errors: number;
  validation_errors: number;
  database_errors: number;
  duplicate_check_errors: number;
  practice_area_errors: number;
  sample_errors: ErrorDetail[];
  validation_summary: {
    total_records: number;
    valid_records: number;
    missing_required_fields: number;
    invalid_emails: number;
    invalid_phone_numbers: number;
    duplicate_headers: number;
  };
}

interface UploadStatus {
  state: string;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  progress?: UploadProgress;
  error?: string;
  upload_id?: string;
  error_summary?: ErrorSummary;
}

const BulkUploadManager = () => {
  const [uploadStatuses, setUploadStatuses] = useState<UploadStatus[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedErrors, setExpandedErrors] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newStatuses: UploadStatus[] = [];
    
    // Initialize status for each file
    for (const file of Array.from(files)) {
      const stateCode = extractStateFromFilename(file.name);
      if (stateCode) {
        newStatuses.push({
          state: stateCode,
          status: 'pending'
        });
      }
    }

    setUploadStatuses(newStatuses);
    setIsUploading(true);

    try {
      // Process files sequentially to avoid overwhelming the system
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const stateCode = extractStateFromFilename(file.name);
        
        if (!stateCode) {
          console.warn(`Could not extract state code from filename: ${file.name}`);
          continue;
        }

        // Update status to uploading
        setUploadStatuses(prev => prev.map(status => 
          status.state === stateCode 
            ? { ...status, status: 'uploading' as const }
            : status
        ));

        try {
          const csvData = await file.text();
          
          console.log(`Starting upload for ${stateCode} (${file.name})`);
          
          const { data, error } = await supabase.functions.invoke('bulk-upload-lawyers', {
            body: {
              state_code: stateCode,
              csv_data: csvData,
              batch_size: 1000
            }
          });

          if (error) {
            // Enhanced error message for common edge function errors
            let errorMessage = error.message;
            if (error.message.includes('non-2xx status code')) {
              errorMessage = 'Upload timeout - file too large. Try reducing batch size or splitting the file.';
            } else if (error.message.includes('CPU Time exceeded')) {
              errorMessage = 'Processing timeout - file contains too many records. Try splitting into smaller files.';
            } else if (error.message.includes('Memory limit exceeded')) {
              errorMessage = 'File too large - reduce file size or batch size.';
            }
            throw new Error(errorMessage);
          }

          if (data.success) {
            setUploadStatuses(prev => prev.map(status => 
              status.state === stateCode 
                ? { 
                    ...status, 
                    status: 'completed' as const,
                    progress: data.progress,
                    upload_id: data.upload_id,
                    error_summary: data.error_summary
                  }
                : status
            ));
            
            toast({
              title: "Upload Completed",
              description: `Successfully uploaded ${data.progress.successful_inserts} lawyers for ${stateCode}`,
            });
          } else {
            throw new Error(data.error || 'Upload failed');
          }

        } catch (error) {
          console.error(`Error uploading ${stateCode}:`, error);
          
          setUploadStatuses(prev => prev.map(status => 
            status.state === stateCode 
              ? { 
                  ...status, 
                  status: 'error' as const,
                  error: error instanceof Error ? error.message : 'Unknown error'
                }
              : status
          ));

          toast({
            title: "Upload Failed",
            description: `Failed to upload ${stateCode}: ${error instanceof Error ? error.message : 'Unknown error'}`,
            variant: "destructive"
          });
        }
      }

    } finally {
      setIsUploading(false);
    }
  };

  const extractStateFromFilename = (filename: string): string | null => {
    // Extract state code from filename (e.g., "lawyers_TX.csv" -> "TX")
    const match = filename.match(/[_-]([A-Z]{2})(?:[_-]|\.)/i);
    return match ? match[1].toUpperCase() : null;
  };

  const getStatusIcon = (status: UploadStatus['status']) => {
    switch (status) {
      case 'pending':
        return <FileText className="h-4 w-4 text-muted-foreground" />;
      case 'uploading':
        return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const calculateOverallProgress = () => {
    if (uploadStatuses.length === 0) return 0;
    
    const totalStates = uploadStatuses.length;
    const completedStates = uploadStatuses.filter(s => s.status === 'completed').length;
    
    return (completedStates / totalStates) * 100;
  };

  const toggleErrorDetails = (stateCode: string) => {
    setExpandedErrors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stateCode)) {
        newSet.delete(stateCode);
      } else {
        newSet.add(stateCode);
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Bulk Lawyer Upload Manager
          </CardTitle>
          <CardDescription>
            Upload CSV files for multiple states. Files should be named with state codes (e.g., lawyers_TX.csv, lawyers_CA.csv).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csv-files">Select CSV Files</Label>
            <Input
              id="csv-files"
              type="file"
              multiple
              accept=".csv"
              onChange={handleFileUpload}
              disabled={isUploading}
              ref={fileInputRef}
            />
          </div>

          {uploadStatuses.length > 0 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>{Math.round(calculateOverallProgress())}%</span>
                </div>
                <Progress value={calculateOverallProgress()} />
              </div>

              <div className="space-y-3">
                {uploadStatuses.map((status) => (
                  <Card key={status.state} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(status.status)}
                        <span className="font-medium">{status.state}</span>
                      </div>
                      <span className="text-sm text-muted-foreground capitalize">
                        {status.status}
                      </span>
                    </div>

                    {status.progress && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Records Processed</span>
                          <span>{status.progress.processed_records}/{status.progress.total_records}</span>
                        </div>
                        <Progress 
                          value={(status.progress.processed_records / status.progress.total_records) * 100} 
                        />
                        
                        <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                          <div>✓ Inserted: {status.progress.successful_inserts}</div>
                          <div>🔄 Merged: {status.progress.duplicate_merges}</div>
                          <div>📋 Areas Mapped: {status.progress.practice_areas_mapped}</div>
                          <div>➕ Areas Created: {status.progress.practice_areas_created}</div>
                          {status.progress.errors > 0 && (
                            <div className="text-destructive">❌ Errors: {status.progress.errors}</div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Error Details Section */}
                    {(status.error || (status.error_summary && status.error_summary.total_errors > 0)) && (
                      <div className="mt-2 space-y-2">
                        {status.error && (
                          <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{status.error}</AlertDescription>
                          </Alert>
                        )}
                        
                        {status.error_summary && status.error_summary.total_errors > 0 && (
                          <div className="border border-orange-200 bg-orange-50 rounded-lg p-3">
                            <div 
                              className="flex items-center justify-between cursor-pointer"
                              onClick={() => toggleErrorDetails(status.state)}
                            >
                              <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-orange-600" />
                                <span className="text-sm font-medium text-orange-800">
                                  {status.error_summary.total_errors} Error{status.error_summary.total_errors !== 1 ? 's' : ''} Found
                                </span>
                              </div>
                              {expandedErrors.has(status.state) ? 
                                <ChevronUp className="h-4 w-4 text-orange-600" /> : 
                                <ChevronDown className="h-4 w-4 text-orange-600" />
                              }
                            </div>
                            
                            {expandedErrors.has(status.state) && (
                              <div className="mt-3 space-y-3">
                                {/* Error Summary */}
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  {status.error_summary.validation_errors > 0 && (
                                    <div className="flex justify-between">
                                      <span className="text-orange-600">Validation:</span>
                                      <span className="font-medium">{status.error_summary.validation_errors}</span>
                                    </div>
                                  )}
                                  {status.error_summary.database_errors > 0 && (
                                    <div className="flex justify-between">
                                      <span className="text-red-600">Database:</span>
                                      <span className="font-medium">{status.error_summary.database_errors}</span>
                                    </div>
                                  )}
                                  {status.error_summary.duplicate_check_errors > 0 && (
                                    <div className="flex justify-between">
                                      <span className="text-yellow-600">Duplicate Check:</span>
                                      <span className="font-medium">{status.error_summary.duplicate_check_errors}</span>
                                    </div>
                                  )}
                                </div>

                                {/* Validation Summary */}
                                {status.error_summary.validation_summary && (
                                  <div className="bg-white rounded p-2 text-xs space-y-1">
                                    <div className="font-medium text-gray-700">CSV Analysis:</div>
                                    <div className="grid grid-cols-2 gap-1 text-gray-600">
                                      <div>Total Records: {status.error_summary.validation_summary.total_records}</div>
                                      <div>Valid Records: {status.error_summary.validation_summary.valid_records}</div>
                                      <div>Missing Fields: {status.error_summary.validation_summary.missing_required_fields}</div>
                                      <div>Invalid Emails: {status.error_summary.validation_summary.invalid_emails}</div>
                                    </div>
                                  </div>
                                )}

                                {/* Sample Errors */}
                                {status.error_summary.sample_errors.length > 0 && (
                                  <div className="space-y-2">
                                    <div className="text-xs font-medium text-gray-700">Sample Errors:</div>
                                    <div className="max-h-32 overflow-y-auto space-y-1">
                                      {status.error_summary.sample_errors.slice(0, 5).map((error, idx) => (
                                        <div key={idx} className="bg-white rounded p-2 text-xs">
                                          <div className={`font-medium ${getErrorTypeColor(error.error_type)}`}>
                                            Row {error.record_index + 1}: {error.error_type}
                                          </div>
                                          <div className="text-gray-600 mt-1">{error.error_message}</div>
                                          {error.sample_record && (
                                            <div className="mt-1 text-gray-500 text-xs">
                                              Sample: {JSON.stringify(error.sample_record, null, 0).slice(0, 100)}...
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                      {status.error_summary.sample_errors.length > 5 && (
                                        <div className="text-xs text-gray-500 text-center">
                                          ...and {status.error_summary.sample_errors.length - 5} more errors
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Alert>
            <FileText className="h-4 w-4" />
            <AlertDescription>
              <strong>CSV Format Requirements:</strong>
              <ul className="list-disc list-inside mt-1 space-y-1 text-sm">
                <li>Practice areas should be separated by semicolons</li>
                <li>Files should include: display_name, email, phone_number, city, state_code, practice_areas</li>
                <li>Duplicate detection will be performed automatically</li>
                <li>Practice areas will be mapped to existing categories or create new ones</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkUploadManager;