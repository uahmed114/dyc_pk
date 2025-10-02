import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth';
import { useNavigate } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Video, Phone, Users, Plus } from 'lucide-react';
import { AppointmentService } from '@/services/platform/appointmentService';
import { Appointment } from '@/types/lawyer-client-platform';
import { Helmet } from 'react-helmet-async';

const Appointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['/api/appointments'],
    queryFn: AppointmentService.getUserAppointments,
    enabled: !!user,
  });

  if (!user) {
    navigate('/sign-in');
    return null;
  }

  const isLawyer = user?.user_metadata?.user_type === 'lawyer';
  const now = new Date();

  const filteredAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.start_time);
    if (filter === 'upcoming') return aptDate >= now;
    if (filter === 'past') return aptDate < now;
    return true;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      scheduled: 'default',
      confirmed: 'default',
      completed: 'secondary',
      cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getMeetingTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Appointments | Drop Your Case</title>
        <meta name="description" content="View and manage your appointments" />
      </Helmet>
      
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-appointments-title">Appointments</h1>
              <p className="text-muted-foreground">
                {isLawyer ? 'Manage your client appointments' : 'View your scheduled consultations'}
              </p>
            </div>
            {isLawyer && (
              <Button onClick={() => navigate('/lawyer-dashboard')} data-testid="button-create-appointment">
                <Plus className="h-4 w-4 mr-2" />
                Create Appointment
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant={filter === 'upcoming' ? 'default' : 'outline'}
              onClick={() => setFilter('upcoming')}
              data-testid="button-filter-upcoming"
            >
              Upcoming
            </Button>
            <Button
              variant={filter === 'past' ? 'default' : 'outline'}
              onClick={() => setFilter('past')}
              data-testid="button-filter-past"
            >
              Past
            </Button>
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              data-testid="button-filter-all"
            >
              All
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No {filter !== 'all' && filter} appointments</h3>
                <p className="text-muted-foreground text-center max-w-md">
                  {isLawyer
                    ? 'You have no appointments scheduled. Create one to get started.'
                    : "You don't have any appointments yet. Find a lawyer to book a consultation."}
                </p>
                <Button
                  className="mt-4"
                  onClick={() => navigate(isLawyer ? '/lawyer-dashboard' : '/find-lawyers')}
                  data-testid="button-get-started"
                >
                  {isLawyer ? 'Create Appointment' : 'Find a Lawyer'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredAppointments.map((appointment: Appointment) => (
                <Card key={appointment.id} className="hover-elevate" data-testid={`card-appointment-${appointment.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          {appointment.title}
                          {getStatusBadge(appointment.status)}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {appointment.description || 'No description provided'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(appointment.start_time).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {new Date(appointment.start_time).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          {' - '}
                          {new Date(appointment.end_time).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        {getMeetingTypeIcon(appointment.meeting_type)}
                        <span className="capitalize">{appointment.meeting_type} Meeting</span>
                      </div>
                      
                      {appointment.location && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{appointment.location}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/messages')}
                        data-testid={`button-view-messages-${appointment.id}`}
                      >
                        View Messages
                      </Button>
                      {appointment.status === 'scheduled' && isLawyer && (
                        <Button
                          size="sm"
                          onClick={async () => {
                            await AppointmentService.updateAppointmentStatus(appointment.id, 'confirmed');
                            window.location.reload();
                          }}
                          data-testid={`button-confirm-${appointment.id}`}
                        >
                          Confirm
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Appointments;
