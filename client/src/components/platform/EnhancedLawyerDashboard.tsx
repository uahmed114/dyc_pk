import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  DollarSign, 
  CalendarDays, 
  MessageSquare, 
  FileText, 
  TrendingUp, 
  Clock,
  Star
} from 'lucide-react';
import { CaseService } from '@/services/platform/caseService';
import { ConversationService } from '@/services/platform/conversationService';
import { AppointmentService } from '@/services/platform/appointmentService';
import { Case, Appointment, LawyerDashboardStats } from '@/types/lawyer-client-platform';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { LawyerAdminNavigation } from '@/components/admin/LawyerAdminNavigation';
import { CreateAppointmentDialog } from '@/components/lawyer/CreateAppointmentDialog';

const EnhancedLawyerDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<LawyerDashboardStats>({
    activeClients: 0,
    pendingPayments: 0,
    upcomingAppointments: 0,
    totalEarnings: 0,
    unreadMessages: 0,
    casesByStatus: {
      open: 0,
      in_progress: 0,
      closed: 0
    }
  });
  const [cases, setCases] = useState<Case[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [casesData, appointmentsData, unreadCount] = await Promise.all([
        CaseService.getLawyerCases().catch(() => []), // Fallback to empty array if fails
        AppointmentService.getUpcomingAppointments(5).catch(() => []),
        ConversationService.getUnreadMessageCount().catch(() => 0)
      ]);

      setCases(casesData);
      setUpcomingAppointments(appointmentsData);

      // Calculate stats
      const casesByStatus = {
        open: casesData.filter(c => c.status === 'open').length,
        in_progress: casesData.filter(c => c.status === 'in_progress').length,
        closed: casesData.filter(c => c.status === 'closed').length
      };

      const activeClients = new Set(casesData.filter(c => c.status !== 'closed').map(c => c.client_id)).size;
      let totalEarnings = 0;
      for (const c of casesData) {
        totalEarnings += (Number(c.case_fee) || 0) + (Number(c.retainer_amount) || 0);
      }

      setStats({
        activeClients,
        pendingPayments: 0, // This would come from payment service
        upcomingAppointments: appointmentsData.length,
        totalEarnings,
        unreadMessages: unreadCount,
        casesByStatus
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error loading dashboard",
        description: "Failed to load dashboard data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Lawyer Dashboard</h1>
          <p className="text-muted-foreground">Manage your clients, cases, and practice</p>
        </div>
        <div className="flex space-x-2">
          <CreateAppointmentDialog />
          <Button variant="outline" asChild>
            <Link to="/lawyer/profile">Update Profile</Link>
          </Button>
          <Button asChild>
            <Link to="/lawyer/cases/new">New Case</Link>
          </Button>
        </div>
      </div>

      {/* Admin Navigation - Add this before Stats Grid */}
      <LawyerAdminNavigation className="mb-6" />

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeClients}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              +15% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingAppointments}</div>
            <p className="text-xs text-muted-foreground">
              Next 7 days
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-gray-50" onClick={() => window.location.href = '/messages'}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unreadMessages}</div>
            <p className="text-xs text-muted-foreground">
              Click to view messages
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Case Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Case Overview</CardTitle>
          <CardDescription>Your case distribution by status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">Open Cases</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{stats.casesByStatus.open}</span>
                <Progress value={(stats.casesByStatus.open / (stats.casesByStatus.open + stats.casesByStatus.in_progress + stats.casesByStatus.closed)) * 100} className="w-16" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">In Progress</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{stats.casesByStatus.in_progress}</span>
                <Progress value={(stats.casesByStatus.in_progress / (stats.casesByStatus.open + stats.casesByStatus.in_progress + stats.casesByStatus.closed)) * 100} className="w-16" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Closed</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{stats.casesByStatus.closed}</span>
                <Progress value={(stats.casesByStatus.closed / (stats.casesByStatus.open + stats.casesByStatus.in_progress + stats.casesByStatus.closed)) * 100} className="w-16" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="cases" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cases">Active Cases</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="cases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Cases</CardTitle>
              <CardDescription>
                Cases requiring your attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {cases.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No active cases</h3>
                  <p className="mt-1 text-sm text-gray-500">Cases will appear here as clients engage your services.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cases.filter(c => c.status !== 'closed').slice(0, 10).map((caseItem) => (
                    <div key={caseItem.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{caseItem.title}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(caseItem.status)}>
                              {caseItem.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getPriorityColor(caseItem.priority)}>
                              {caseItem.priority}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{caseItem.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Created: {new Date(caseItem.created_at).toLocaleDateString()}</span>
                          {caseItem.due_date && (
                            <span className="flex items-center">
                              <Clock className="mr-1 h-3 w-3" />
                              Due: {new Date(caseItem.due_date).toLocaleDateString()}
                            </span>
                          )}
                          {caseItem.case_type && (
                            <Badge variant="outline" className="text-xs">{caseItem.case_type}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="ml-4 flex space-x-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/case/${caseItem.id}`}>View</Link>
                        </Button>
                        <Button size="sm" asChild>
                          <Link to={`/case/${caseItem.id}/messages`}>Message</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                  {cases.filter(c => c.status !== 'closed').length > 10 && (
                    <div className="text-center">
                      <Button variant="outline" asChild>
                        <Link to="/lawyer/cases">View All Cases</Link>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>
                Your scheduled meetings with clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarDays className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No upcoming appointments</h3>
                  <p className="mt-1 text-sm text-gray-500">Your schedule is clear for now.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <h4 className="font-medium">{appointment.title}</h4>
                        <p className="text-sm text-muted-foreground">{appointment.description}</p>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{appointment.meeting_type}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(appointment.start_time).toLocaleString()}
                          </span>
                          {appointment.location && (
                            <span className="text-sm text-muted-foreground">
                              • {appointment.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/lawyer/appointment/${appointment.id}`}>View</Link>
                        </Button>
                        {appointment.meeting_type === 'video' && (
                          <Button size="sm">Join Call</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Client Management</CardTitle>
              <CardDescription>
                Your client relationships and communications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Client Management</h3>
                <p className="mt-1 text-sm text-gray-500">Advanced client management features coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Your practice performance this month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Case Success Rate</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={87} className="w-20" />
                    <span className="text-sm font-medium">87%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Client Satisfaction</span>
                  <div className="flex items-center space-x-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">4.8/5</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Response Time</span>
                  <span className="text-sm font-medium">&lt; 2 hours</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
                <CardDescription>Financial performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">This Month</span>
                  <span className="text-sm font-medium">${(stats.totalEarnings * 0.3).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Average Case Value</span>
                  <span className="text-sm font-medium">${(stats.totalEarnings / Math.max(cases.length, 1)).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Growth</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium text-green-500">+15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedLawyerDashboard;