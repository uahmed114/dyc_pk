// Enhanced security utilities with comprehensive validation and rate limiting
import { supabase } from '@/integrations/supabase/client';

// Rate limiting storage (in production, use proper storage like Redis)
class RateLimiter {
  private attempts: Map<string, { count: number; resetTime: number }> = new Map();

  check(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const attempt = this.attempts.get(key);

    if (!attempt || now > attempt.resetTime) {
      this.attempts.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }

    if (attempt.count >= maxAttempts) {
      return false;
    }

    attempt.count++;
    return true;
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }
}

export const enhancedRateLimit = new RateLimiter();

// Enhanced email validation with security considerations
export function validateEmailEnhanced(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  
  // Length check
  if (email.length < 5 || email.length > 254) return false;
  
  // Basic format validation
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!emailRegex.test(email)) return false;
  
  // Security checks
  const suspiciousPatterns = [
    /\.\./,  // Double dots
    /^\./, // Starting with dot
    /\.$/, // Ending with dot
    /@\./,  // Domain starting with dot
    /@[.-]/, // Domain starting with dash
  ];
  
  return !suspiciousPatterns.some(pattern => pattern.test(email));
}

// Enhanced name validation
export function validateName(name: string): boolean {
  if (!name || typeof name !== 'string') return false;
  
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > 100) return false;
  
  // Check for dangerous characters
  const dangerousChars = /[<>'"&{}]/;
  if (dangerousChars.test(trimmed)) return false;
  
  // Ensure it contains at least one letter
  const hasLetter = /[a-zA-Z]/.test(trimmed);
  if (!hasLetter) return false;
  
  // Check for excessive special characters
  const specialCharCount = (trimmed.match(/[^a-zA-Z0-9\s\-'\.]/g) || []).length;
  if (specialCharCount > trimmed.length * 0.3) return false;
  
  return true;
}

// Enhanced password validation
export function validatePassword(password: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  // Check for common weak patterns
  const weakPatterns = [
    /(.)\1{3,}/, // Repeated characters
    /123456|654321|qwerty|password|admin/i, // Common sequences
  ];
  
  if (weakPatterns.some(pattern => pattern.test(password))) {
    errors.push('Password contains common weak patterns');
  }
  
  return { isValid: errors.length === 0, errors };
}

// Session validation
export function validateSession(userId: string): boolean {
  if (!userId || typeof userId !== 'string') return false;
  
  // UUID format validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(userId);
}

// Input sanitization
export function sanitizeInput(input: string, maxLength: number = 1000): string {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
}

// Security event logging
export async function logSecurityEvent(
  eventType: string,
  userId?: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    // Validate event type
    if (!eventType || typeof eventType !== 'string' || eventType.length > 100) {
      console.warn('Invalid security event type:', eventType);
      return;
    }
    
    // Rate limit security logging per user
    const rateLimitKey = `security_log_${userId || 'anonymous'}`;
    if (!enhancedRateLimit.check(rateLimitKey, 50, 60000)) { // 50 events per minute
      console.warn('Security logging rate limit exceeded for:', userId);
      return;
    }
    
    const sanitizedDetails = details ? 
      Object.fromEntries(
        Object.entries(details).map(([key, value]) => [
          key,
          typeof value === 'string' ? sanitizeInput(value, 500) : value
        ])
      ) : null;
    
    // Log to edge function for proper audit trail
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/log-security-action`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: eventType,
          details: sanitizedDetails,
        }),
      });
    }
    
    // Also log to console for development
    console.log(`🔒 Security Event: ${eventType}`, {
      userId,
      details: sanitizedDetails,
      timestamp: new Date().toISOString(),
    });
    
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
}

// Search query validation
export function validateSearchQuery(query: string): { isValid: boolean; sanitized: string; errors: string[] } {
  const errors: string[] = [];
  
  if (!query || typeof query !== 'string') {
    return { isValid: false, sanitized: '', errors: ['Search query is required'] };
  }
  
  const trimmed = query.trim();
  
  if (trimmed.length === 0) {
    return { isValid: false, sanitized: '', errors: ['Search query cannot be empty'] };
  }
  
  if (trimmed.length > 200) {
    errors.push('Search query too long (max 200 characters)');
  }
  
  // Check for SQL injection patterns
  const sqlPatterns = [
    /(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/gi,
    /['";\-\-\/\*]/,
    /(\bor\b|\band\b).*[=<>]/i,
  ];
  
  const hasSqlInjection = sqlPatterns.some(pattern => pattern.test(trimmed));
  if (hasSqlInjection) {
    errors.push('Invalid characters in search query');
  }
  
  // Check for XSS patterns
  const xssPatterns = [
    /<script/gi,
    /javascript:/gi,
    /on\w+=/gi,
    /<iframe/gi,
  ];
  
  const hasXss = xssPatterns.some(pattern => pattern.test(trimmed));
  if (hasXss) {
    errors.push('Invalid content in search query');
  }
  
  const sanitized = sanitizeInput(trimmed, 200);
  
  return {
    isValid: errors.length === 0,
    sanitized,
    errors
  };
}

// Add the missing validation functions
export function validateSearchTerm(searchTerm: string): boolean {
  if (!searchTerm || typeof searchTerm !== 'string') return false;
  
  const result = validateSearchQuery(searchTerm);
  return result.isValid;
}

export function validateLocation(location: string): boolean {
  if (!location || typeof location !== 'string') return false;
  
  const trimmed = location.trim();
  if (trimmed.length === 0 || trimmed.length > 100) return false;
  
  // Allow letters, numbers, spaces, commas, periods, and hyphens
  const locationRegex = /^[a-zA-Z0-9\s,.\-]+$/;
  if (!locationRegex.test(trimmed)) return false;
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /<script/gi,
    /javascript:/gi,
    /on\w+=/gi,
    /['";<>{}]/,
  ];
  
  return !suspiciousPatterns.some(pattern => pattern.test(trimmed));
}

// URL validation for redirects
export function validateRedirectUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  try {
    const parsed = new URL(url);
    
    // Only allow HTTPS in production
    if (import.meta.env.PROD && parsed.protocol !== 'https:') {
      return false;
    }
    
    // Allow HTTP for development
    if (!import.meta.env.PROD && !['http:', 'https:'].includes(parsed.protocol)) {
      return false;
    }
    
    // Check for suspicious domains
    const suspiciousTlds = ['.tk', '.ml', '.ga', '.cf'];
    if (suspiciousTlds.some(tld => parsed.hostname.endsWith(tld))) {
      return false;
    }
    
    return true;
  } catch {
    return false;
  }
}

// Content Security Policy helper
export function generateCSPNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
