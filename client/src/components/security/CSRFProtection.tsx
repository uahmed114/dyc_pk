import React, { useEffect } from 'react';
import { useSecurityContext } from './SecurityProvider';

interface CSRFProtectionProps {
  children: React.ReactNode;
}

export const CSRFProtection: React.FC<CSRFProtectionProps> = ({ children }) => {
  const { csrfToken, refreshCSRFToken } = useSecurityContext();

  useEffect(() => {
    // Set CSRF token in meta tag for form submissions
    const existingMeta = document.querySelector('meta[name="csrf-token"]');
    if (existingMeta) {
      existingMeta.setAttribute('content', csrfToken);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'csrf-token';
      meta.content = csrfToken;
      document.head.appendChild(meta);
    }

    // Refresh token on focus to prevent stale tokens
    const handleFocus = () => {
      const tokenAge = Date.now() - (sessionStorage.getItem('csrf_token_timestamp') ? 
        parseInt(sessionStorage.getItem('csrf_token_timestamp')!) : 0);
      
      // Refresh if token is older than 15 minutes
      if (tokenAge > 15 * 60 * 1000) {
        refreshCSRFToken();
        sessionStorage.setItem('csrf_token_timestamp', Date.now().toString());
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [csrfToken, refreshCSRFToken]);

  return <>{children}</>;
};