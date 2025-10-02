import { supabase } from '@/integrations/supabase/client';

export interface CreateNotificationRequest {
  user_id: string;
  title: string;
  message: string;
  type: 'message' | 'appointment' | 'payment' | 'case' | 'system';
  action_url?: string;
  related_id?: string;
}

export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(data: CreateNotificationRequest): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .insert(data);

    if (error) throw error;
  }

  /**
   * Send notification when a new message is received
   */
  static async notifyNewMessage(
    recipientId: string, 
    senderName: string, 
    caseTitle: string,
    conversationId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: recipientId,
      title: `New message from ${senderName}`,
      message: `You have a new message regarding "${caseTitle}"`,
      type: 'message',
      action_url: `/messages?conversation=${conversationId}`,
      related_id: conversationId
    });
  }

  /**
   * Send notification when a new case is created
   */
  static async notifyNewCase(
    lawyerId: string,
    clientName: string,
    caseTitle: string,
    caseId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: lawyerId,
      title: 'New Case Assignment',
      message: `${clientName} has created a new case: "${caseTitle}"`,
      type: 'case',
      action_url: `/case/${caseId}`,
      related_id: caseId
    });
  }

  /**
   * Send notification when case status changes
   */
  static async notifyCaseStatusChange(
    clientId: string,
    caseTitle: string,
    newStatus: string,
    caseId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: clientId,
      title: 'Case Status Update',
      message: `Your case "${caseTitle}" status has been updated to: ${newStatus}`,
      type: 'case',
      action_url: `/case/${caseId}`,
      related_id: caseId
    });
  }

  /**
   * Send notification for appointment reminders
   */
  static async notifyAppointmentReminder(
    userId: string,
    appointmentTitle: string,
    appointmentTime: string,
    appointmentId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      title: 'Appointment Reminder',
      message: `Your appointment "${appointmentTitle}" is scheduled for ${appointmentTime}`,
      type: 'appointment',
      action_url: `/appointment/${appointmentId}`,
      related_id: appointmentId
    });
  }

  /**
   * Send notification for payment reminders
   */
  static async notifyPaymentDue(
    clientId: string,
    amount: number,
    dueDate: string,
    invoiceId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: clientId,
      title: 'Payment Due',
      message: `Payment of $${amount} is due on ${dueDate}`,
      type: 'payment',
      action_url: `/payment/${invoiceId}`,
      related_id: invoiceId
    });
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
  }

  /**
   * Get unread notification count for a user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  }
}