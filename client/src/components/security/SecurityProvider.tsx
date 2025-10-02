import React, { createContext, useContext, useState, useEffect } from 'react';
import { generateCSRFToken } from '@/utils/security-sanitizer';
import { enhancedRateLimit, logSecurityEvent } from '@/utils/security-enhanced';

interface SecurityContextType {
  csrfToken: string;
  refreshCSRFToken: () => void;
  checkRateLimit: (action: string, maxAttempts?: number) => boolean;
  logSecurityAction: (action: string, details?: Record<string, any>) => void;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const useSecurityContext = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurityContext must be used within a SecurityProvider');
  }
  return context;
};

interface SecurityProviderProps {
  children: React.ReactNode;
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ children }) => {
  const [csrfToken, setCSRFToken] = useState<string>('');

  const refreshCSRFToken = () => {
    const newToken = generateCSRFToken();
    setCSRFToken(newToken);
    sessionStorage.setItem('csrf_token', newToken);
  };

  const checkRateLimit = (action: string, maxAttempts: number = 5) => {
    const key = `${action}_${Date.now().toString().slice(0, -3)}`; // Per minute
    return enhancedRateLimit.check(key, maxAttempts, 60000);
  };

  const logSecurityAction = async (action: string, details?: Record<string, any>) => {
    try {
      await logSecurityEvent(action, undefined, details);
    } catch (error) {
      console.error('Failed to log security action:', error);
    }
  };

  useEffect(() => {
    // Initialize CSRF token
    const existingToken = sessionStorage.getItem('csrf_token');
    if (existingToken && existingToken.length === 64) {
      setCSRFToken(existingToken);
    } else {
      refreshCSRFToken();
    }

    // Refresh CSRF token every 30 minutes
    const interval = setInterval(refreshCSRFToken, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const value: SecurityContextType = {
    csrfToken,
    refreshCSRFToken,
    checkRateLimit,
    logSecurityAction,
  };

  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
};