import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {apiKey: connectionSettings.settings.api_key, fromEmail: connectionSettings.settings.from_email};
}

async function getUncachableResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail: fromEmail || 'noreply@dropyourcase.pk'
  };
}

export interface AppointmentEmailData {
  clientEmail: string;
  clientName: string;
  lawyerName: string;
  appointmentTitle: string;
  appointmentDate: string;
  appointmentTime: string;
  location?: string;
  meetingType: string;
  description?: string;
}

export class EmailService {
  static async sendAppointmentConfirmation(data: AppointmentEmailData): Promise<void> {
    try {
      const { client, fromEmail } = await getUncachableResendClient();
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .header {
                background-color: #006600;
                color: white;
                padding: 30px 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
              }
              .content {
                background-color: #f9f9f9;
                padding: 30px 20px;
                border-radius: 0 0 8px 8px;
              }
              .appointment-details {
                background-color: white;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
                border-left: 4px solid #006600;
              }
              .detail-row {
                margin: 12px 0;
                display: flex;
                align-items: baseline;
              }
              .detail-label {
                font-weight: 600;
                min-width: 120px;
                color: #006600;
              }
              .detail-value {
                color: #333;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #ddd;
                color: #666;
                font-size: 14px;
              }
              .button {
                display: inline-block;
                background-color: #006600;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                margin-top: 20px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 style="margin: 0;">Appointment Confirmed</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">Drop Your Case</p>
            </div>
            
            <div class="content">
              <p>Dear ${data.clientName},</p>
              
              <p>Your appointment with <strong>${data.lawyerName}</strong> has been confirmed.</p>
              
              <div class="appointment-details">
                <h3 style="margin-top: 0; color: #006600;">Appointment Details</h3>
                
                <div class="detail-row">
                  <span class="detail-label">Title:</span>
                  <span class="detail-value">${data.appointmentTitle}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Date:</span>
                  <span class="detail-value">${data.appointmentDate}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Time:</span>
                  <span class="detail-value">${data.appointmentTime}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-label">Meeting Type:</span>
                  <span class="detail-value">${data.meetingType}</span>
                </div>
                
                ${data.location ? `
                <div class="detail-row">
                  <span class="detail-label">Location:</span>
                  <span class="detail-value">${data.location}</span>
                </div>
                ` : ''}
                
                ${data.description ? `
                <div class="detail-row">
                  <span class="detail-label">Description:</span>
                  <span class="detail-value">${data.description}</span>
                </div>
                ` : ''}
              </div>
              
              <p>Please arrive 5 minutes early for your appointment. If you need to reschedule or cancel, please contact us as soon as possible.</p>
              
              <center>
                <a href="https://${process.env.REPLIT_DEV_DOMAIN || 'dropyourcase.pk'}/messages" class="button">View in Messages</a>
              </center>
              
              <div class="footer">
                <p>This is an automated email from Drop Your Case. Please do not reply directly to this email.</p>
                <p>© ${new Date().getFullYear()} Drop Your Case. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `;

      await client.emails.send({
        from: fromEmail,
        to: data.clientEmail,
        subject: `Appointment Confirmed with ${data.lawyerName} - ${data.appointmentDate}`,
        html: htmlContent,
      });
      
      console.log('Appointment confirmation email sent successfully to:', data.clientEmail);
    } catch (error) {
      console.error('Error sending appointment confirmation email:', error);
      throw error;
    }
  }

  static async sendLawyerResponseNotification(
    clientEmail: string,
    clientName: string,
    lawyerName: string,
    messagePreview: string
  ): Promise<void> {
    try {
      const { client, fromEmail } = await getUncachableResendClient();
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .header {
                background-color: #006600;
                color: white;
                padding: 30px 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
              }
              .content {
                background-color: #f9f9f9;
                padding: 30px 20px;
                border-radius: 0 0 8px 8px;
              }
              .message-preview {
                background-color: white;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
                border-left: 4px solid #006600;
                font-style: italic;
                color: #555;
              }
              .button {
                display: inline-block;
                background-color: #006600;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                margin-top: 20px;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #ddd;
                color: #666;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 style="margin: 0;">New Message from Your Lawyer</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">Drop Your Case</p>
            </div>
            
            <div class="content">
              <p>Dear ${clientName},</p>
              
              <p><strong>${lawyerName}</strong> has sent you a message:</p>
              
              <div class="message-preview">
                "${messagePreview.length > 200 ? messagePreview.substring(0, 200) + '...' : messagePreview}"
              </div>
              
              <p>Click the button below to view the full message and respond:</p>
              
              <center>
                <a href="https://${process.env.REPLIT_DEV_DOMAIN || 'dropyourcase.pk'}/messages" class="button">View Message</a>
              </center>
              
              <div class="footer">
                <p>This is an automated email from Drop Your Case. Please do not reply directly to this email.</p>
                <p>© ${new Date().getFullYear()} Drop Your Case. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `;

      await client.emails.send({
        from: fromEmail,
        to: clientEmail,
        subject: `New message from ${lawyerName}`,
        html: htmlContent,
      });
      
      console.log('Lawyer response notification email sent successfully to:', clientEmail);
    } catch (error) {
      console.error('Error sending lawyer response notification email:', error);
      throw error;
    }
  }
}
