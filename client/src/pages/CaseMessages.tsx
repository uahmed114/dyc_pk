import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, 
  Send, 
  Phone, 
  Video, 
  Paperclip,
  MoreVertical,
  User
} from 'lucide-react';
import { ConversationService } from '@/services/platform/conversationService';
import { LawyerCaseService } from '@/services/platform/lawyerCaseService';
import { Case, Conversation, Message } from '@/types/lawyer-client-platform';
import { useToast } from '@/hooks/use-toast';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

const CaseMessagesPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isLawyer } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [case_, setCase] = useState<Case | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (id && user) {
      loadCaseAndConversation();
    }
  }, [id, user]);

  const loadCaseAndConversation = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      
      // Load case information first
      const caseData = await LawyerCaseService.getCaseWithClientInfo(id);
      
      if (!caseData) {
        toast({
          title: "Case not found",
          description: "The requested case was not found or you don't have access to it.",
          variant: "destructive",
        });
        navigate('/lawyer-dashboard');
        return;
      }
      
      setCase(caseData);
      
      // Get or create conversation for this case
      const conversationData = await ConversationService.getOrCreateConversation(id);
      setConversation(conversationData);
      
      // Load messages for this conversation
      const messagesData = await ConversationService.getConversationMessages(conversationData.id);
      setMessages(messagesData);
      
      // Mark messages as read
      await ConversationService.markMessagesAsRead(conversationData.id);
      
    } catch (error) {
      console.error('Error loading case and conversation:', error);
      toast({
        title: "Error loading messages",
        description: "Failed to load case messages. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation || !user || sending) return;
    
    try {
      setSending(true);
      
      const message = await ConversationService.sendMessage({
        conversation_id: conversation.id,
        message_text: newMessage.trim(),
        message_type: 'text'
      });
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully.",
      });
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error sending message",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!user || !isLawyer()) {
    navigate('/lawyer-sign-in');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!case_) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Case Not Found</h1>
            <p className="text-muted-foreground mb-4">The requested case was not found.</p>
            <Button onClick={() => navigate('/lawyer-dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-4">
        <div className="max-w-4xl mx-auto h-[calc(100vh-200px)] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-white">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => navigate(`/case/${case_.id}`)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Case
              </Button>
              <div>
                <h1 className="text-lg font-semibold">{case_.title}</h1>
                <p className="text-sm text-muted-foreground">
                  {case_.client_first_name && case_.client_last_name && (
                    `Messaging with ${case_.client_first_name} ${case_.client_last_name}`
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <Card className="flex-grow flex flex-col">
            <CardContent className="flex-grow flex flex-col p-0">
              <ScrollArea className="flex-grow p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className="mb-4">
                      <User className="mx-auto h-12 w-12 text-gray-300" />
                    </div>
                    <h3 className="font-medium mb-2">Start the conversation</h3>
                    <p className="text-sm">
                      Send a message to begin communicating about this case.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            message.sender_id === user.id
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="text-sm">{message.message_text}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender_id === user.id 
                              ? 'text-primary-foreground/70' 
                              : 'text-muted-foreground'
                          }`}>
                            {new Date(message.created_at).toLocaleString()}
                            {message.sender_id === user.id && message.is_read && (
                              <span className="ml-2">✓ Read</span>
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex items-end space-x-2">
                  <Button variant="outline" size="sm">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <div className="flex-grow">
                    <Textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      className="min-h-[60px] resize-none"
                      disabled={sending}
                    />
                  </div>
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                    size="sm"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Press Enter to send, Shift+Enter for new line
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CaseMessagesPage;