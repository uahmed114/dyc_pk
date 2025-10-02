import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarIcon, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/auth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

interface CreateAppointmentDialogProps {
  triggerButton?: React.ReactNode;
  defaultClientId?: string;
  defaultCaseId?: string;
}

export const CreateAppointmentDialog = ({ triggerButton, defaultClientId, defaultCaseId }: CreateAppointmentDialogProps) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    clientId: defaultClientId || '',
    caseId: defaultCaseId || '',
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endTime: '',
    location: '',
    meetingType: 'in-person' as 'in-person' | 'video' | 'phone',
  });

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      // When opening, set defaults and clear other fields
      setFormData({
        clientId: defaultClientId || '',
        caseId: defaultCaseId || '',
        title: '',
        description: '',
        startDate: '',
        startTime: '',
        endTime: '',
        location: '',
        meetingType: 'in-person',
      });
    } else {
      // When closing, reset to defaults (clears any stale values)
      setFormData({
        clientId: defaultClientId || '',
        caseId: defaultCaseId || '',
        title: '',
        description: '',
        startDate: '',
        startTime: '',
        endTime: '',
        location: '',
        meetingType: 'in-person',
      });
    }
  }, [open, defaultClientId, defaultCaseId]);

  // Fetch lawyer's active cases (open and in-progress) to get clients
  const { data: cases = [], isLoading } = useQuery({
    queryKey: ['/api/lawyer/cases', user?.id, 'active', defaultCaseId],
    queryFn: async () => {
      if (!user) return [];
      
      // Fetch active cases
      const { data: activeCases, error: activeCasesError } = await supabase
        .from('cases')
        .select(`
          id,
          title,
          client_id,
          status,
          profiles:client_id (
            id,
            first_name,
            last_name,
            email
          )
        `)
        .eq('lawyer_id', user.id)
        .in('status', ['open', 'in_progress'])
        .order('created_at', { ascending: false });

      if (activeCasesError) throw activeCasesError;
      
      let allCases = activeCases || [];
      
      // If a default case is provided and not already in the list, fetch and include it
      if (defaultCaseId && !allCases.find(c => c.id === defaultCaseId)) {
        const { data: defaultCase, error: defaultCaseError } = await supabase
          .from('cases')
          .select(`
            id,
            title,
            client_id,
            status,
            profiles:client_id (
              id,
              first_name,
              last_name,
              email
            )
          `)
          .eq('id', defaultCaseId)
          .eq('lawyer_id', user.id)
          .single();
        
        if (!defaultCaseError && defaultCase) {
          allCases = [defaultCase, ...allCases];
        }
      }
      
      return allCases;
    },
    enabled: !!user && open,
  });

  // Get unique clients from cases
  const clients = cases.reduce((acc: any[], caseItem: any) => {
    if (caseItem.profiles && !acc.find(c => c.id === caseItem.profiles.id)) {
      acc.push(caseItem.profiles);
    }
    return acc;
  }, []);

  // Filter cases by selected client
  const clientCases = formData.clientId
    ? cases.filter((c: any) => c.profiles?.id === formData.clientId)
    : [];

  const handleSubmit = async () => {
    if (!user) return;

    if (!formData.clientId || !formData.caseId || !formData.title || !formData.startDate || !formData.startTime || !formData.endTime) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
      const endDateTime = new Date(`${formData.startDate}T${formData.endTime}`);

      // Create appointment
      const { data: appointment, error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          case_id: formData.caseId,
          client_id: formData.clientId,
          lawyer_id: user.id,
          title: formData.title,
          description: formData.description,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          location: formData.location || null,
          meeting_type: formData.meetingType,
          status: 'confirmed',
        })
        .select()
        .single();

      if (appointmentError) throw appointmentError;

      // Get client details for email
      const selectedClient = clients.find((c: any) => c.id === formData.clientId);

      // Send email notification with authentication
      if (selectedClient?.email) {
        try {
          // Get auth token
          const { data: { session } } = await supabase.auth.getSession();
          if (!session?.access_token) {
            console.error('No auth token available for email notification');
          } else {
            const response = await fetch('/api/appointments/send-confirmation', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
              },
              body: JSON.stringify({
                clientEmail: selectedClient.email,
                clientName: `${selectedClient.first_name} ${selectedClient.last_name}`,
                lawyerName: `${user.user_metadata?.first_name} ${user.user_metadata?.last_name}`,
                lawyerId: user.id,
                appointmentTitle: formData.title,
                appointmentDate: startDateTime.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }),
                appointmentTime: `${startDateTime.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                })} - ${endDateTime.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}`,
                location: formData.location,
                meetingType: formData.meetingType,
                description: formData.description,
              }),
            });

            if (!response.ok) {
              console.error('Failed to send confirmation email');
            }
          }
        } catch (emailError) {
          console.error('Error sending email:', emailError);
        }
      }

      toast({
        title: 'Appointment Created',
        description: `Appointment with ${selectedClient?.first_name} ${selectedClient?.last_name} has been created and confirmed.`,
      });

      // Invalidate queries to refresh appointment lists
      await queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/lawyer/appointments'] });

      setOpen(false);
      setFormData({
        clientId: defaultClientId || '',
        caseId: defaultCaseId || '',
        title: '',
        description: '',
        startDate: '',
        startTime: '',
        endTime: '',
        location: '',
        meetingType: 'in-person',
      });
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        title: 'Error',
        description: 'Failed to create appointment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button data-testid="button-create-appointment">
            <Plus className="h-4 w-4 mr-2" />
            Create Appointment
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Appointment</DialogTitle>
          <DialogDescription>
            Schedule a new appointment with your client. They will receive an email confirmation.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="client">Client *</Label>
            <Select value={formData.clientId} onValueChange={(value) => {
              setFormData({ ...formData, clientId: value, caseId: '' });
            }}>
              <SelectTrigger id="client" data-testid="select-client">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {isLoading ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">
                    Loading clients...
                  </div>
                ) : clients.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">
                    No clients with active cases found
                  </div>
                ) : (
                  clients.map((client: any) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.first_name} {client.last_name} ({client.email})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {formData.clientId && (
            <div className="space-y-2">
              <Label htmlFor="case">Case *</Label>
              <Select value={formData.caseId} onValueChange={(value) => setFormData({ ...formData, caseId: value })}>
                <SelectTrigger id="case" data-testid="select-case">
                  <SelectValue placeholder="Select a case" />
                </SelectTrigger>
                <SelectContent>
                  {isLoading ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      Loading cases...
                    </div>
                  ) : clientCases.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No active cases found for this client
                    </div>
                  ) : (
                    clientCases.map((caseItem: any) => (
                      <SelectItem key={caseItem.id} value={caseItem.id}>
                        {caseItem.title}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Appointment Title *</Label>
            <Input
              id="title"
              data-testid="input-title"
              placeholder="e.g., Initial Consultation"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              data-testid="input-description"
              placeholder="Additional details about the appointment..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                data-testid="input-date"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meetingType">Meeting Type *</Label>
              <Select value={formData.meetingType} onValueChange={(value: any) => setFormData({ ...formData, meetingType: value })}>
                <SelectTrigger id="meetingType" data-testid="select-meeting-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="video">Video Call</SelectItem>
                  <SelectItem value="phone">Phone Call</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                data-testid="input-start-time"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">End Time *</Label>
              <Input
                id="endTime"
                data-testid="input-end-time"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          {formData.meetingType === 'in-person' && (
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                data-testid="input-location"
                placeholder="Office address or meeting location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
          )}

          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !formData.clientId || !formData.caseId || !formData.title || !formData.startDate || !formData.startTime || !formData.endTime}
            className="w-full"
            data-testid="button-submit-appointment"
          >
            {isSubmitting ? 'Creating...' : 'Create Appointment'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
