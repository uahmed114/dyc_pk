import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ChevronDown, 
  ChevronRight, 
  Database, 
  User, 
  RefreshCw, 
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

interface DatabaseHealth {
  tables: { name: string; status: 'connected' | 'error'; count?: number }[];
  connection: 'connected' | 'error';
}

export const LawyerAdminDebugPanel: React.FC = () => {
  const { user, profile, userType, loading, profileLoading } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [dbHealth, setDbHealth] = useState<DatabaseHealth>({ tables: [], connection: 'error' });
  const [isLoadingHealth, setIsLoadingHealth] = useState(false);

  const checkDatabaseHealth = async () => {
    setIsLoadingHealth(true);
    try {
      const tableResults = await Promise.allSettled([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('cases').select('*', { count: 'exact', head: true }),
        supabase.from('appointments').select('*', { count: 'exact', head: true }),
        supabase.from('conversations').select('*', { count: 'exact', head: true })
      ]);

      const tableNames = ['profiles', 'cases', 'appointments', 'conversations'];
      const tableStatuses = tableResults.map((result, index) => {
        if (result.status === 'fulfilled') {
          const { count, error } = result.value;
          return {
            name: tableNames[index],
            status: error ? 'error' as const : 'connected' as const,
            count: count || 0
          };
        } else {
          return {
            name: tableNames[index],
            status: 'error' as const,
            count: 0
          };
        }
      });

      setDbHealth({
        tables: tableStatuses,
        connection: tableStatuses.some(t => t.status === 'connected') ? 'connected' : 'error'
      });
    } catch (error) {
      console.error('Database health check failed:', error);
      setDbHealth({ tables: [], connection: 'error' });
    } finally {
      setIsLoadingHealth(false);
    }
  };

  useEffect(() => {
    checkDatabaseHealth();
  }, []);

  const createSampleCase = async () => {
    try {
      const { data, error } = await supabase
        .from('cases')
        .insert([
          {
            title: 'Sample Legal Case - ' + new Date().toISOString().split('T')[0],
            description: 'This is a test case created for debugging purposes.',
            status: 'open',
            priority: 'medium',
            case_type: 'consultation',
            client_id: user?.id,
            lawyer_id: user?.id,
            case_fee: 500.00
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: "Sample Case Created",
        description: "A test case has been added for debugging.",
      });
      
      checkDatabaseHealth(); // Refresh counts
    } catch (error) {
      console.error('Error creating sample case:', error);
      toast({
        title: "Error",
        description: "Failed to create sample case.",
        variant: "destructive",
      });
    }
  };

  const createSampleAppointment = async () => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(14, 0, 0, 0);

      const { data, error } = await supabase
        .from('appointments')
        .insert([
          {
            title: 'Sample Consultation - ' + new Date().toISOString().split('T')[0],
            description: 'Test appointment for debugging purposes.',
            start_time: tomorrow.toISOString(),
            end_time: new Date(tomorrow.getTime() + 60 * 60 * 1000).toISOString(),
            meeting_type: 'in_person',
            status: 'scheduled',
            client_id: user?.id,
            lawyer_id: user?.id
          }
        ])
        .select();

      if (error) throw error;

      toast({
        title: "Sample Appointment Created",
        description: "A test appointment has been scheduled for debugging.",
      });
      
      checkDatabaseHealth(); // Refresh counts
    } catch (error) {
      console.error('Error creating sample appointment:', error);
      toast({
        title: "Error",
        description: "Failed to create sample appointment.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Debug Panel</h1>
          <p className="text-muted-foreground">System diagnostics and testing tools</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/lawyer-dashboard">← Back to Dashboard</Link>
        </Button>
      </div>

      {/* User Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Current User Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">Authentication Status</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <code className="text-xs bg-muted px-1 rounded">{user?.id || 'None'}</code>
                </div>
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span>{user?.email || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Loading:</span>
                  <Badge variant={loading ? 'default' : 'outline'}>
                    {loading ? 'Loading' : 'Complete'}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Profile Information</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>User Type:</span>
                  <Badge variant="outline">{userType || 'Unknown'}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>First Name:</span>
                  <span>{profile?.first_name || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Name:</span>
                  <span>{profile?.last_name || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Profile Loading:</span>
                  <Badge variant={profileLoading ? 'default' : 'outline'}>
                    {profileLoading ? 'Loading' : 'Complete'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Database Health */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Database Health</span>
              {dbHealth.connection === 'connected' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={checkDatabaseHealth}
              disabled={isLoadingHealth}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingHealth ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {dbHealth.tables.map((table) => (
              <div key={table.name} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">{table.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {table.count !== undefined ? `${table.count} records` : 'N/A'}
                  </div>
                </div>
                {table.status === 'connected' ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Test Actions</CardTitle>
          <CardDescription>Create sample data for testing purposes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={createSampleCase}>
              <Plus className="h-4 w-4 mr-2" />
              Create Sample Case
            </Button>
            <Button variant="outline" onClick={createSampleAppointment}>
              <Plus className="h-4 w-4 mr-2" />
              Create Sample Appointment
            </Button>
            <Button variant="outline" asChild>
              <Link to="/lawyer-dashboard/admin/test-cases">
                <Plus className="h-4 w-4 mr-2" />
                Test Case Management
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/lawyer-dashboard/admin/platform-health">
                <Database className="h-4 w-4 mr-2" />
                Platform Health Check
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Environment Info */}
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50">
              <CardTitle className="flex items-center justify-between">
                <span>Environment Details</span>
                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="space-y-2 text-sm font-mono">
                <div className="flex justify-between">
                  <span>Current URL:</span>
                  <span>{window.location.origin}</span>
                </div>
                <div className="flex justify-between">
                  <span>Route:</span>
                  <span>{window.location.pathname}</span>
                </div>
                <div className="flex justify-between">
                  <span>User Agent:</span>
                  <span className="text-xs truncate max-w-xs">{navigator.userAgent}</span>
                </div>
                <div className="flex justify-between">
                  <span>Timestamp:</span>
                  <span>{new Date().toISOString()}</span>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};