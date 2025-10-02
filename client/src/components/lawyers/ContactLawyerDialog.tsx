import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MessageCircle, Phone, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { NotificationService } from '@/services/platform/notificationService';

interface ContactLawyerDialogProps {
  lawyerId: string;
  lawyerName: string;
  lawyerPhone?: string;
  consultationFee?: number;
}

export const ContactLawyerDialog = ({ lawyerId, lawyerName, lawyerPhone, consultationFee }: ContactLawyerDialogProps) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [caseTitle, setCaseTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSendMessage = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to contact lawyers.",
        variant: "destructive",
      });
      navigate('/signin');
      return;
    }

    if (!message.trim() || !caseTitle.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both a case title and message.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create a case first
      const { data: caseData, error: caseError } = await supabase
        .from('cases')
        .insert({
          client_id: user.id,
          lawyer_id: lawyerId,
          title: caseTitle,
          description: message,
          status: 'open',
          case_type: 'consultation'
        })
        .select()
        .single();

      if (caseError) throw caseError;

      // Create a conversation
      const { data: conversationData, error: conversationError } = await supabase
        .from('conversations')
        .insert({
          case_id: caseData.id,
          participant_1: user.id,
          participant_2: lawyerId
        })
        .select()
        .single();

      if (conversationError) throw conversationError;

      // Send initial message
      const { error: messageError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationData.id,
          sender_id: user.id,
          message_text: message,
          message_type: 'text'
        });

      if (messageError) throw messageError;

      // Send notification to the lawyer
      try {
        await NotificationService.notifyNewCase(
          lawyerId,
          `${user.user_metadata?.first_name || 'New'} ${user.user_metadata?.last_name || 'Client'}`,
          caseTitle,
          caseData.id
        );

        await NotificationService.notifyNewMessage(
          lawyerId,
          `${user.user_metadata?.first_name || 'New'} ${user.user_metadata?.last_name || 'Client'}`,
          caseTitle,
          conversationData.id
        );
      } catch (notificationError) {
        console.error('Error sending notifications:', notificationError);
        // Don't throw here as the main functionality succeeded
      }

      setOpen(false);
      setMessage('');
      setCaseTitle('');

      // Show success message and navigate to messages
      toast({
        title: "Message Sent Successfully",
        description: `Your message has been sent to ${lawyerName}. You can view the conversation in your messages.`,
      });

      // Navigate to messages instead of the case page
      navigate('/messages');
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhoneCall = () => {
    if (lawyerPhone) {
      window.location.href = `tel:${lawyerPhone}`;
    }
  };

  const handleRequestAppointment = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to request appointments.",
        variant: "destructive",
      });
      navigate('/signin');
      return;
    }

    // For now, just send a message about appointment request
    setCaseTitle('Appointment Request');
    setMessage(`I would like to schedule a consultation with you. Please let me know your available times.`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <MessageCircle className="w-4 h-4 mr-2" />
          Contact Lawyer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact {lawyerName}</DialogTitle>
          <DialogDescription>
            Send a message to start a conversation and create a case.
            {consultationFee && (
              <span className="block mt-1 text-sm font-medium">
                Consultation fee: ${consultationFee}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            {lawyerPhone && (
              <Button
                variant="outline"
                size="sm"
                onClick={handlePhoneCall}
                className="flex-1"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRequestAppointment}
              className="flex-1"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Appointment
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="case-title">Case Title</Label>
            <Input
              id="case-title"
              placeholder="Brief description of your legal matter"
              value={caseTitle}
              onChange={(e) => setCaseTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Describe your legal issue and how this lawyer can help you..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>

          <Button 
            onClick={handleSendMessage} 
            disabled={isSubmitting || !message.trim() || !caseTitle.trim()}
            className="w-full"
          >
            {isSubmitting ? 'Sending...' : 'Send Message & Create Case'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};