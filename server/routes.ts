import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { EmailService } from "./services/emailService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Appointment email confirmation endpoint
  app.post("/api/appointments/send-confirmation", async (req, res) => {
    try {
      const {
        clientEmail,
        clientName,
        lawyerName,
        appointmentTitle,
        appointmentDate,
        appointmentTime,
        location,
        meetingType,
        description
      } = req.body;

      if (!clientEmail || !clientName || !lawyerName || !appointmentTitle || !appointmentDate || !appointmentTime || !meetingType) {
        return res.status(400).json({ error: 'Missing required fields' });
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
      const { clientEmail, clientName, lawyerName, messagePreview } = req.body;

      if (!clientEmail || !clientName || !lawyerName || !messagePreview) {
        return res.status(400).json({ error: 'Missing required fields' });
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
