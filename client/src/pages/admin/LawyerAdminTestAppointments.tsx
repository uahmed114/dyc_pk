import React, { useState, useEffect } from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { AppointmentService } from '@/services/platform/appointmentService';
import { Appointment } from '@/types/lawyer-client-platform';
import { supabase } from '@/integrations/supabase/client';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Clock,
  MapPin,
  Video,
  Phone,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';

const LawyerAdminTestAppointments = () => {
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const appointmentsData = await AppointmentService.getUpcomingAppointments(50);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast({
        title: "Error",
        description: "Failed to load appointments.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const createTestAppointment = async () => {
    try {
      setCreating(true);
      const testAppointments = [
        {
          title: 'Initial Consultation',
          description: 'First meeting to discuss case details and legal options.',
          meeting_type: 'in_person' as const,
          location: '123 Legal Ave, Suite 100, City'
        },
        {
          title: 'Case Strategy Review',
          description: 'Review discovery materials and discuss litigation strategy.',
          meeting_type: 'video' as const,
          location: 'Zoom Meeting'
        },
        {
          title: 'Settlement Negotiation',
          description: 'Meeting with opposing counsel to discuss settlement terms.',
          meeting_type: 'phone' as const,
          location: 'Conference Call'
        },
        {
          title: 'Document Signing',
          description: 'Final document review and contract signing ceremony.',
          meeting_type: 'in_person' as const,
          location: 'Law Office Conference Room'
        }
      ];

      const randomAppointment = testAppointments[Math.floor(Math.random() * testAppointments.length)];
      
      // Create appointment for tomorrow at a random hour between 9 AM and 5 PM
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0);
      
      const endTime = new Date(tomorrow);
      endTime.setHours(endTime.getHours() + 1);

      await AppointmentService.createAppointment({
        ...randomAppointment,
        title: `${randomAppointment.title} - ${tomorrow.toLocaleDateString()}`,
        start_time: tomorrow.toISOString(),
        end_time: endTime.toISOString(),
        lawyer_id: 'test-lawyer-id' // Using placeholder for testing
      });

      toast({
        title: "Test Appointment Created",
        description: `Created: ${randomAppointment.title}`,
      });

      loadAppointments();
    } catch (error) {
      console.error('Error creating test appointment:', error);
      toast({
        title: "Error",
        description: "Failed to create test appointment.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const deleteAppointment = async (appointmentId: string) => {
    try {
      // Since deleteAppointment doesn't exist, we'll use a direct Supabase call for testing
      const { error } = await supabase.from('appointments').delete().eq('id', appointmentId);
      if (error) throw error;
      
      toast({
        title: "Appointment Deleted",
        description: "Test appointment has been removed.",
      });
      loadAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      toast({
        title: "Error",
        description: "Failed to delete appointment.",
        variant: "destructive",
      });
    }
  };

  const getMeetingTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-4 w-4 text-blue-600" />;
      case 'phone':
        return <Phone className="h-4 w-4 text-green-600" />;
      case 'in_person':
        return <Users className="h-4 w-4 text-purple-600" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-600" />;
    }
  };

  const getMeetingTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-blue-100 text-blue-800';
      case 'phone': return 'bg-green-100 text-green-800';
      case 'in_person': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'rescheduled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  return (
    <AdminRouteGuard>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Appointment System Testing</h1>
                <p className="text-muted-foreground">Test appointment scheduling, management, and workflows</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/lawyer-dashboard">← Back to Dashboard</Link>
              </Button>
            </div>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Test Actions</CardTitle>
                <CardDescription>Create and manage test appointments for development</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2">
                  <Button onClick={createTestAppointment} disabled={creating}>
                    <Plus className="h-4 w-4 mr-2" />
                    {creating ? 'Creating...' : 'Create Random Test Appointment'}
                  </Button>
                  <Button variant="outline" onClick={loadAppointments} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh Appointments
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/lawyer-dashboard/admin/feature-status">
                      View Feature Status
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Appointments List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Current Appointments ({appointments.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Loading appointments...
                  </div>
                ) : appointments.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No appointments found</h3>
                    <p className="mt-1 text-sm text-gray-500">Create a test appointment to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center space-x-2">
                            {getMeetingTypeIcon(appointment.meeting_type)}
                            <h4 className="font-medium">{appointment.title}</h4>
                            <Badge className={getMeetingTypeColor(appointment.meeting_type)}>
                              {appointment.meeting_type.replace('_', ' ')}
                            </Badge>
                            <Badge className={getStatusColor(appointment.status)}>
                              {appointment.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{appointment.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>
                                {formatDateTime(appointment.start_time).date} at {formatDateTime(appointment.start_time).time}
                              </span>
                            </div>
                            {appointment.location && (
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span className="truncate max-w-xs">{appointment.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4 flex space-x-2">
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => deleteAppointment(appointment.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default LawyerAdminTestAppointments;