import React, { useState, useEffect } from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { 
  Database, 
  RefreshCw, 
  CheckCircle,
  XCircle,
  AlertTriangle,
  Server,
  Users,
  FileText,
  Calendar,
  MessageSquare,
  Shield,
  Activity
} from 'lucide-react';

interface SystemHealth {
  database: {
    status: 'healthy' | 'warning' | 'error';
    response_time: number;
    tables: { name: string; count: number; status: 'healthy' | 'error' }[];
  };
  authentication: {
    status: 'healthy' | 'warning' | 'error';
    user_count: number;
  };
  overall_health: number;
}

const LawyerAdminPlatformHealth = () => {
  const { toast } = useToast();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);

  const checkPlatformHealth = async () => {
    try {
      setLoading(true);
      const startTime = Date.now();
      
      // Test database connection and get table counts
      const tableQueries = [
        { name: 'profiles', query: supabase.from('profiles').select('*', { count: 'exact', head: true }) },
        { name: 'cases', query: supabase.from('cases').select('*', { count: 'exact', head: true }) },
        { name: 'appointments', query: supabase.from('appointments').select('*', { count: 'exact', head: true }) },
        { name: 'conversations', query: supabase.from('conversations').select('*', { count: 'exact', head: true }) }
      ];

      const tableResults = await Promise.allSettled(
        tableQueries.map(async ({ name, query }) => {
          const { count, error } = await query;
          return {
            name,
            count: count || 0,
            status: error ? 'error' as const : 'healthy' as const
          };
        })
      );

      const tables = tableResults.map((result, index) => {
        if (result.status === 'fulfilled') {
          return result.value;
        } else {
          return {
            name: tableQueries[index].name,
            count: 0,
            status: 'error' as const
          };
        }
      });

      const responseTime = Date.now() - startTime;
      
      // Test authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      const authStatus = authError ? 'error' : user ? 'healthy' : 'warning';

      // Get user count
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      const healthyTables = tables.filter(t => t.status === 'healthy').length;
      const totalTables = tables.length;
      const overallHealth = Math.round((healthyTables / totalTables) * 100);

      const systemHealth: SystemHealth = {
        database: {
          status: healthyTables === totalTables ? 'healthy' : healthyTables > totalTables / 2 ? 'warning' : 'error',
          response_time: responseTime,
          tables
        },
        authentication: {
          status: authStatus,
          user_count: userCount || 0
        },
        overall_health: overallHealth
      };

      setHealth(systemHealth);
      
      if (overallHealth < 70) {
        toast({
          title: "Platform Health Warning",
          description: `System health is at ${overallHealth}%. Some issues detected.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error checking platform health:', error);
      toast({
        title: "Health Check Failed",
        description: "Failed to perform platform health check.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkPlatformHealth();
  }, []);

  const getStatusIcon = (status: 'healthy' | 'warning' | 'error') => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: 'healthy' | 'warning' | 'error') => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800 border-green-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const getHealthColor = (health: number) => {
    if (health >= 90) return 'text-green-600';
    if (health >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTableIcon = (tableName: string) => {
    switch (tableName) {
      case 'profiles': return <Users className="h-4 w-4" />;
      case 'cases': return <FileText className="h-4 w-4" />;
      case 'appointments': return <Calendar className="h-4 w-4" />;
      case 'conversations': return <MessageSquare className="h-4 w-4" />;
      case 'lawyers': return <Shield className="h-4 w-4" />;
      default: return <Database className="h-4 w-4" />;
    }
  };

  return (
    <AdminRouteGuard>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Platform Health Check</h1>
                <p className="text-muted-foreground">Monitor system status and performance metrics</p>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={checkPlatformHealth} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Health Check
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/lawyer-dashboard">← Back to Dashboard</Link>
                </Button>
              </div>
            </div>

            {loading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Performing health check...
                  </div>
                </CardContent>
              </Card>
            ) : health ? (
              <>
                {/* Overall Health */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Activity className="h-5 w-5" />
                      <span>Overall Platform Health</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">System Health Score</span>
                        <span className={`text-3xl font-bold ${getHealthColor(health.overall_health)}`}>
                          {health.overall_health}%
                        </span>
                      </div>
                      <Progress value={health.overall_health} className="w-full" />
                      <div className="text-sm text-muted-foreground">
                        {health.overall_health >= 90 && "🟢 All systems operational"}
                        {health.overall_health >= 70 && health.overall_health < 90 && "🟡 Some issues detected"}
                        {health.overall_health < 70 && "🔴 Critical issues require attention"}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Database Health */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Database className="h-5 w-5" />
                        <span>Database Health</span>
                      </div>
                      <Badge variant="outline" className={getStatusColor(health.database.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(health.database.status)}
                          <span>{health.database.status}</span>
                        </div>
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span>Response Time:</span>
                        <span className="font-mono">{health.database.response_time}ms</span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {health.database.tables.map((table) => (
                          <div key={table.name} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center space-x-2">
                              {getTableIcon(table.name)}
                              <div>
                                <div className="font-medium text-sm">{table.name}</div>
                                <div className="text-xs text-muted-foreground">
                                  {table.count.toLocaleString()} records
                                </div>
                              </div>
                            </div>
                            {getStatusIcon(table.status)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Authentication Health */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-5 w-5" />
                        <span>Authentication System</span>
                      </div>
                      <Badge variant="outline" className={getStatusColor(health.authentication.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(health.authentication.status)}
                          <span>{health.authentication.status}</span>
                        </div>
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Total Users:</span>
                        <span className="text-2xl font-bold">{health.authentication.user_count.toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        User authentication and session management system
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Test and debug platform components</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" asChild>
                        <Link to="/lawyer-dashboard/admin/test-cases">
                          <FileText className="h-4 w-4 mr-2" />
                          Test Cases
                        </Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link to="/lawyer-dashboard/admin/test-appointments">
                          <Calendar className="h-4 w-4 mr-2" />
                          Test Appointments
                        </Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link to="/lawyer-dashboard/admin/debug">
                          <Server className="h-4 w-4 mr-2" />
                          Debug Panel
                        </Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link to="/admin-dashboard">
                          <Activity className="h-4 w-4 mr-2" />
                          Main Admin Dashboard
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <XCircle className="mx-auto h-12 w-12 text-red-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Health Check Failed</h3>
                    <p className="mt-1 text-sm text-gray-500">Unable to retrieve platform health data.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default LawyerAdminPlatformHealth;