
import React, { useState } from 'react';
import { Phone, Mail, Copy, Check, CreditCard, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

interface ContactInfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerName: string;
  phoneNumber?: string;
  email?: string;
  contactType: 'phone' | 'email';
}

export const ContactInfoDialog = ({
  isOpen,
  onClose,
  lawyerName,
  phoneNumber,
  email,
  contactType
}: ContactInfoDialogProps) => {
  const { user } = useAuth();
  const { hasAccess, createCheckout } = useSubscription();
  const { toast } = useToast();
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyToClipboard = async (text: string, type: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'phone') {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2000);
      } else {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
      }
      toast({
        title: "Copied to clipboard",
        description: `${type === 'phone' ? 'Phone number' : 'Email address'} copied successfully.`,
      });
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSubscribeClick = async () => {
    try {
      await createCheckout();
      toast({
        title: "Redirecting to checkout",
        description: "You'll be redirected to complete your subscription.",
      });
    } catch (error) {
      console.error('Subscription error:', error);
      toast({
        title: "Subscription Error",
        description: "Failed to start subscription process. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show sign-in prompt if user is not authenticated
  if (!user) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-brand-600" />
              Contact {lawyerName}
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              <p className="text-gray-600 mb-4">
                Sign in to view lawyer contact information and connect with {lawyerName}.
              </p>
              <div className="flex gap-3 justify-center">
                <Link to="/signin" onClick={onClose}>
                  <Button size="sm">Sign In</Button>
                </Link>
                <Link to="/signup" onClick={onClose}>
                  <Button variant="outline" size="sm">Create Account</Button>
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Show subscription prompt if user doesn't have access
  if (!hasAccess()) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-brand-600" />
              Contact {lawyerName}
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-4">
              <p className="text-gray-700 mb-4">
                Subscription required to view contact information for {lawyerName}.
              </p>
              <p className="text-sm text-gray-600 mb-4">
                Subscribe for $7.99/month to access lawyer contact details and connect directly with legal professionals.
              </p>
              <div className="flex gap-3 justify-center">
                <Button size="sm" onClick={handleSubscribeClick}>
                  Subscribe - $7.99/month
                </Button>
                <Link to="/plans" onClick={onClose}>
                  <Button variant="outline" size="sm">View Plans</Button>
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Show contact information for subscribed users
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {contactType === 'phone' ? (
              <Phone className="h-5 w-5 text-brand-600" />
            ) : (
              <Mail className="h-5 w-5 text-brand-600" />
            )}
            Contact {lawyerName}
          </DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {contactType === 'phone' && phoneNumber ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Phone Number</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(phoneNumber, 'phone')}
                  className="h-8 w-8 p-0"
                >
                  {copiedPhone ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">{phoneNumber}</span>
                <a href={`tel:${phoneNumber}`}>
                  <Button size="sm" className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    Call Now
                  </Button>
                </a>
              </div>
            </div>
          ) : contactType === 'email' && email ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Email Address</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(email, 'email')}
                  className="h-8 w-8 p-0"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold break-all">{email}</span>
                <a href={`mailto:${email}`}>
                  <Button size="sm" className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    Send Email
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="text-red-700">
                {contactType === 'phone' ? 'Phone number' : 'Email address'} not available for this lawyer.
              </p>
            </div>
          )}

          {/* Show both contact methods if both are available */}
          {contactType === 'phone' && email && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Email Address</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(email, 'email')}
                  className="h-8 w-8 p-0"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold break-all">{email}</span>
                <a href={`mailto:${email}`}>
                  <Button size="sm" variant="outline" className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    Send Email
                  </Button>
                </a>
              </div>
            </div>
          )}

          {contactType === 'email' && phoneNumber && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Phone Number</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(phoneNumber, 'phone')}
                  className="h-8 w-8 p-0"
                >
                  {copiedPhone ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">{phoneNumber}</span>
                <a href={`tel:${phoneNumber}`}>
                  <Button size="sm" variant="outline" className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    Call Now
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
