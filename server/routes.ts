import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { EmailService } from "./services/emailService";
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://axpbbxvwadlddxpcrlvz.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function registerRoutes(app: Express): Promise<Server> {
  // Appointment email confirmation endpoint
  app.post("/api/appointments/send-confirmation", async (req, res) => {
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
      }

      const token = authHeader.substring(7);
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);

      if (authError || !user) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
      }

      const {
        clientEmail,
        clientName,
        lawyerName,
        appointmentTitle,
        appointmentDate,
        appointmentTime,
        location,
        meetingType,
        description,
        lawyerId
      } = req.body;

      if (!clientEmail || !clientName || !lawyerName || !appointmentTitle || !appointmentDate || !appointmentTime || !meetingType || !lawyerId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Verify the authenticated user is the lawyer creating the appointment
      if (user.id !== lawyerId) {
        return res.status(403).json({ error: 'Forbidden: You can only send notifications for your own appointments' });
      }

      await EmailService.sendAppointmentConfirmation({
        clientEmail,
        clientName,
        lawyerName,
        appointmentTitle,
        appointmentDate,
        appointmentTime,
        location,
        meetingType,
        description
      });

      res.json({ success: true, message: 'Confirmation email sent successfully' });
    } catch (error) {
      console.error('Error sending appointment confirmation email:', error);
      res.status(500).json({ error: 'Failed to send confirmation email' });
    }
  });

  // Lawyer response notification endpoint
  app.post("/api/messages/notify-client", async (req, res) => {
    try {
      // Verify authentication
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
      }

      const token = authHeader.substring(7);
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);

      if (authError || !user) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
      }

      const { clientEmail, clientName, lawyerName, messagePreview, lawyerId } = req.body;

      if (!clientEmail || !clientName || !lawyerName || !messagePreview || !lawyerId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Verify the authenticated user is the lawyer sending the message
      if (user.id !== lawyerId) {
        return res.status(403).json({ error: 'Forbidden: You can only send notifications for your own messages' });
      }

      await EmailService.sendLawyerResponseNotification(
        clientEmail,
        clientName,
        lawyerName,
        messagePreview
      );

      res.json({ success: true, message: 'Notification email sent successfully' });
    } catch (error) {
      console.error('Error sending notification email:', error);
      res.status(500).json({ error: 'Failed to send notification email' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
