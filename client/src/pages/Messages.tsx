import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import { Button } from '@/components/ui/button';
import { Users, Calendar } from 'lucide-react';
import { MessagingInterface } from '@/components/messaging/MessagingInterface';
import { Conversation } from '@/types/lawyer-client-platform';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { useNavigate } from 'react-router-dom';

const MessagesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  if (!user) {
    navigate('/sign-in');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Messages</h1>
              <p className="text-muted-foreground">
                Secure communication with your legal team
              </p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => navigate('/find-lawyers')}>
                <Users className="h-4 w-4 mr-2" />
                Find a Lawyer
              </Button>
              <Button variant="outline" onClick={() => navigate('/appointments')}>
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Consultation
              </Button>
            </div>
          </div>

          <MessagingInterface
            selectedConversation={selectedConversation}
            onConversationSelect={setSelectedConversation}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MessagesPage;