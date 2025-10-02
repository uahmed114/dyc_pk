import React, { useState } from 'react';
import { useSecurityContext } from './SecurityProvider';
import { toast } from '@/hooks/use-toast';

interface SecureFormWrapperProps {
  children: React.ReactNode;
  onSubmit: (data: any) => Promise<void>;
  rateLimitAction?: string;
  maxAttempts?: number;
  className?: string;
}

export const SecureFormWrapper: React.FC<SecureFormWrapperProps> = ({
  children,
  onSubmit,
  rateLimitAction = 'form_submit',
  maxAttempts = 5,
  className = ''
}) => {
  const { csrfToken, checkRateLimit, logSecurityAction } = useSecurityContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Rate limiting check
    if (!checkRateLimit(rateLimitAction, maxAttempts)) {
      toast({
        variant: "destructive",
        title: "Too many attempts",
        description: "Please wait before trying again.",
      });
      await logSecurityAction('rate_limit_exceeded', { action: rateLimitAction });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData(event.currentTarget);
      
      // Add CSRF token to form data
      formData.append('csrf_token', csrfToken);
      
      // Convert FormData to object
      const data = Object.fromEntries(formData.entries());
      
      await onSubmit(data);
      
      await logSecurityAction('form_submit_success', { action: rateLimitAction });
    } catch (error) {
      console.error('Form submission error:', error);
      await logSecurityAction('form_submit_error', { 
        action: rateLimitAction, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: "Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <input type="hidden" name="csrf_token" value={csrfToken} />
      {React.Children.map(children, child => {
        if (React.isValidElement(child) && child.type === 'button' && child.props.type === 'submit') {
          return React.cloneElement(child, { disabled: isSubmitting } as any);
        }
        return child;
      })}
    </form>
  );
};