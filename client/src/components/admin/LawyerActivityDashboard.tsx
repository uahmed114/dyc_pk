import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Calendar, 
  MapPin, 
  Scale,
  TrendingUp,
  Clock,
  Activity
} from 'lucide-react';

interface LawyerStats {
  totalLawyers: number;
  verifiedLawyers: number;
  pendingLawyers: number;
  activeLawyers: number;
  stateDistribution: { [key: string]: number };
  recentActivity: LawyerActivity[];
}

interface LawyerActivity {
  id: string;
  first_name?: string;
  last_name?: string;
  action: string;
  created_at: string;
  office_state?: string;
  verification_status?: string;
}

const LawyerActivityDashboard = () => {
  const [stats, setStats] = useState<LawyerStats>({
    totalLawyers: 0,
    verifiedLawyers: 0,
    pendingLawyers: 0,
    activeLawyers: 0,
    stateDistribution: {},
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLawyerStats();
  }, []);

  const fetchLawyerStats = async () => {
    try {
      // Get all lawyers
      const { data: lawyers, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'lawyer')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const totalLawyers = lawyers?.length || 0;
      const verifiedLawyers = lawyers?.filter(l => l.is_verified).length || 0;
      const pendingLawyers = lawyers?.filter(l => !l.is_verified).length || 0;

      // Calculate state distribution
      const stateDistribution: { [key: string]: number } = {};
      lawyers?.forEach(lawyer => {
        if (lawyer.office_state) {
          stateDistribution[lawyer.office_state] = (stateDistribution[lawyer.office_state] || 0) + 1;
        }
      });

      // Recent activity (last 10 lawyers)
      const recentActivity: LawyerActivity[] = lawyers?.slice(0, 10).map(lawyer => ({
        id: lawyer.id,
        first_name: lawyer.first_name,
        last_name: lawyer.last_name,
        action: 'profile_created',
        created_at: lawyer.created_at || '',
        office_state: lawyer.office_state,
        verification_status: lawyer.verification_status
      })) || [];

      setStats({
        totalLawyers,
        verifiedLawyers,
        pendingLawyers,
        activeLawyers: verifiedLawyers, // For now, consider verified as active
        stateDistribution,
        recentActivity
      });
    } catch (error) {
      console.error('Error fetching lawyer stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const topStates = Object.entries(stats.stateDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Lawyers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLawyers}</div>
            <p className="text-xs text-muted-foreground">
              Registered on platform
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Lawyers</CardTitle>
            <UserCheck className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.verifiedLawyers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalLawyers > 0 ? `${Math.round((stats.verifiedLawyers / stats.totalLawyers) * 100)}%` : '0%'} of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
            <UserX className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stats.pendingLawyers}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting verification
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active This Month</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.activeLawyers}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +{stats.pendingLawyers} pending
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geographic Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Geographic Distribution
            </CardTitle>
            <CardDescription>Top states by lawyer count</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topStates.length > 0 ? (
                topStates.map(([state, count]) => (
                  <div key={state} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="font-medium">{state}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary">{count}</Badge>
                      <div className="w-16 bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${(count / stats.totalLawyers) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No geographic data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest lawyer registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentActivity.length > 0 ? (
                stats.recentActivity.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <div>
                        <p className="font-medium text-sm">
                          {activity.first_name} {activity.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Registered • {activity.office_state || 'No state'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={activity.verification_status === 'verified' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {activity.verification_status || 'pending'}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(activity.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Lawyer Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Scale className="h-5 w-5 mr-2" />
            Lawyer Overview
          </CardTitle>
          <CardDescription>All registered lawyers and their status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentActivity.map((lawyer) => (
                  <TableRow key={lawyer.id}>
                    <TableCell className="font-medium">
                      {lawyer.first_name} {lawyer.last_name}
                    </TableCell>
                    <TableCell>
                      {lawyer.office_state ? (
                        <div className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {lawyer.office_state}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground">-</span>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={lawyer.verification_status === 'verified' ? 'default' : 'secondary'}
                      >
                        {lawyer.verification_status || 'pending'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(lawyer.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerActivityDashboard;