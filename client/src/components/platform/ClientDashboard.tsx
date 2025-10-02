import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarDays, MessageSquare, DollarSign, FileText, Plus, User } from 'lucide-react';
import { CaseService } from '@/services/platform/caseService';
import { ConversationService } from '@/services/platform/conversationService';
import { AppointmentService } from '@/services/platform/appointmentService';
import { Case, Appointment, ClientDashboardStats } from '@/types/lawyer-client-platform';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

const ClientDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ClientDashboardStats>({
    activeCases: 0,
    totalSpent: 0,
    upcomingAppointments: 0,
    unreadMessages: 0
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
        CaseService.getUserCases(),
        AppointmentService.getUpcomingAppointments(5),
        ConversationService.getUnreadMessageCount()
      ]);

      setCases(casesData);
      setUpcomingAppointments(appointmentsData);

      // Calculate stats
      const activeCaseCount = casesData.filter(c => c.status === 'open' || c.status === 'in_progress').length;
      const totalSpent = casesData.reduce((sum, c) => sum + (c.case_fee || 0) + (c.retainer_amount || 0), 0);

      setStats({
        activeCases: activeCaseCount,
        totalSpent,
        upcomingAppointments: appointmentsData.length,
        unreadMessages: unreadCount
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
          <h1 className="text-3xl font-bold">Client Dashboard</h1>
          <p className="text-muted-foreground">Manage your cases, appointments, and communications</p>
        </div>
        <Button asChild>
          <Link to="/find-lawyers">
            <Plus className="mr-2 h-4 w-4" />
            Find a Lawyer
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCases}</div>
            <p className="text-xs text-muted-foreground">
              Cases in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalSpent.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Across all cases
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
              Next 30 days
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

      {/* Main Content */}
      <Tabs defaultValue="cases" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cases">My Cases</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        <TabsContent value="cases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Cases</CardTitle>
              <CardDescription>
                Your active and recent legal cases
              </CardDescription>
            </CardHeader>
            <CardContent>
              {cases.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No cases yet</h3>
                  <p className="mt-1 text-sm text-gray-500">Get started by finding a lawyer for your legal needs.</p>
                  <div className="mt-6">
                    <Button asChild>
                      <Link to="/find-lawyers">Find a Lawyer</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {cases.slice(0, 5).map((caseItem) => (
                    <div key={caseItem.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <h4 className="font-medium">{caseItem.title}</h4>
                        <p className="text-sm text-muted-foreground">{caseItem.description}</p>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(caseItem.status)}>
                            {caseItem.status.replace('_', ' ')}
                          </Badge>
                          {caseItem.case_type && (
                            <Badge variant="outline">{caseItem.case_type}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          {new Date(caseItem.created_at).toLocaleDateString()}
                        </p>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/case/${caseItem.id}`}>View Details</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                  {cases.length > 5 && (
                    <div className="text-center">
                      <Button variant="outline" asChild>
                        <Link to="/cases">View All Cases</Link>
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
                Your scheduled meetings with lawyers
              </CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarDays className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No upcoming appointments</h3>
                  <p className="mt-1 text-sm text-gray-500">Schedule a consultation with a lawyer.</p>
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
                        </div>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/appointment/${appointment.id}`}>View</Link>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Messages</CardTitle>
              <CardDescription>
                Your conversations with lawyers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Messages</h3>
                <p className="mt-1 text-sm text-gray-500">Secure communication with your lawyers.</p>
                <div className="mt-6">
                  <Button asChild>
                    <Link to="/messages">View All Messages</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientDashboard;