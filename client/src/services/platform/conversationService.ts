import { supabase } from '@/integrations/supabase/client';
import { Conversation, Message, SendMessageRequest, MessageType } from '@/types/lawyer-client-platform';
import { NotificationService } from './notificationService';

export class ConversationService {
  /**
   * Get or create a conversation for a case
   */
  static async getOrCreateConversation(caseId: string): Promise<Conversation> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get the case to find participants
    const { data: caseData, error: caseError } = await supabase
      .from('cases')
      .select('client_id, lawyer_id')
      .eq('id', caseId)
      .single();

    if (caseError) throw caseError;
    if (!caseData.lawyer_id) throw new Error('Case does not have an assigned lawyer');

    // Check if conversation already exists
    const { data: existingConversation, error: fetchError } = await supabase
      .from('conversations')
      .select('*')
      .eq('case_id', caseId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;

    if (existingConversation) {
      return existingConversation;
    }

    // Create new conversation
    const { data: newConversation, error: createError } = await supabase
      .from('conversations')
      .insert({
        case_id: caseId,
        participant_1: caseData.client_id,
        participant_2: caseData.lawyer_id
      })
      .select()
      .single();

    if (createError) throw createError;
    return newConversation;
  }

  /**
   * Send a message in a conversation
   */
  static async sendMessage(request: SendMessageRequest): Promise<Message> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: request.conversation_id,
        sender_id: user.id,
        message_text: request.message_text,
        message_type: request.message_type || 'text',
        file_url: request.file_url,
        file_name: request.file_name,
        file_size: request.file_size
      })
      .select()
      .single();

    if (error) throw error;

    // Update conversation's last_message_at
    await supabase
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', request.conversation_id);

    // Send notification to the other participant
    try {
      const { data: conversation } = await supabase
        .from('conversations')
        .select('participant_1, participant_2, case_id')
        .eq('id', request.conversation_id)
        .single();

      if (conversation) {
        const recipientId = conversation.participant_1 === user.id 
          ? conversation.participant_2 
          : conversation.participant_1;

        // Get case title for notification
        const { data: caseData } = await supabase
          .from('cases')
          .select('title')
          .eq('id', conversation.case_id)
          .single();

        // Get sender name
        const { data: senderProfile } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', user.id)
          .single();

        const senderName = senderProfile 
          ? `${senderProfile.first_name || ''} ${senderProfile.last_name || ''}`.trim()
          : 'Someone';

        await NotificationService.notifyNewMessage(
          recipientId,
          senderName,
          caseData?.title || 'Case Discussion',
          request.conversation_id
        );
      }
    } catch (notificationError) {
      console.error('Error sending message notification:', notificationError);
      // Don't throw here as the main functionality succeeded
    }

    return data ? {
      ...data,
      message_type: data.message_type as any
    } : null;
  }

  /**
   * Get messages for a conversation
   */
  static async getConversationMessages(conversationId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data?.map(msg => ({
      ...msg,
      message_type: msg.message_type as any
    })) || [];
  }

  /**
   * Get user conversations
   */
  static async getUserConversations(): Promise<Conversation[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        cases (
          title,
          status
        )
      `)
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
      .order('last_message_at', { ascending: false, nullsFirst: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get unread message count for user
   */
  static async getUnreadMessageCount(): Promise<number> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get all conversations where user is a participant
    const { data: conversations, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`);

    if (convError) throw convError;

    if (!conversations || conversations.length === 0) return 0;

    const conversationIds = conversations.map(c => c.id);

    // Count unread messages in these conversations (not sent by current user)
    const { count, error } = await supabase
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .in('conversation_id', conversationIds)
      .neq('sender_id', user.id)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  }

  /**
   * Mark messages as read
   */
  static async markMessagesAsRead(conversationId: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', user.id);

    if (error) throw error;
  }
}