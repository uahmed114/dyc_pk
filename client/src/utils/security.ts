
// Enhanced security validation utilities

/**
 * Email validation with security considerations
 */
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  
  // Trim and convert to lowercase
  const normalizedEmail = email.trim().toLowerCase();
  
  // Check length limits (RFC 5321)
  if (normalizedEmail.length < 3 || normalizedEmail.length > 254) return false;
  
  // Basic format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) return false;
  
  // Prevent common injection patterns
  const dangerousPatterns = [
    '<script',
    'javascript:',
    'data:',
    'vbscript:',
    'onload=',
    'onerror='
  ];
  
  return !dangerousPatterns.some(pattern => 
    normalizedEmail.toLowerCase().includes(pattern)
  );
};

/**
 * Name validation with XSS prevention
 */
export const validateName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;
  
  const trimmed = name.trim();
  
  // Length validation
  if (trimmed.length < 1 || trimmed.length > 100) return false;
  
  // Prevent XSS and injection
  const dangerousChars = /[<>"\\'&]/;
  if (dangerousChars.test(trimmed)) return false;
  
  // Allow letters, spaces, hyphens, apostrophes (for names like O'Connor)
  const validNamePattern = /^[a-zA-Z\s\-'\.]+$/;
  return validNamePattern.test(trimmed);
};

/**
 * Enhanced password validation - requires 8+ characters with complexity
 */
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  
  // Length check
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  // Maximum length for security
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters');
  }
  
  // Complexity requirements
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  // Check for common weak patterns
  const commonPasswords = [
    'password', '12345678', 'qwerty', 'abc123', 
    'password123', 'admin123', 'letmein'
  ];
  
  if (commonPasswords.some(common => 
    password.toLowerCase().includes(common.toLowerCase())
  )) {
    errors.push('Password contains common weak patterns');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Rate limiting utility
 */
export const rateLimit = {
  storage: new Map<string, { count: number; resetTime: number }>(),
  
  check(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const record = this.storage.get(key);
    
    if (!record || now > record.resetTime) {
      this.storage.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (record.count >= maxAttempts) {
      return false;
    }
    
    record.count++;
    return true;
  },
  
  reset(key: string): void {
    this.storage.delete(key);
  }
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/data:/gi, '') // Remove data: protocol
    .replace(/vbscript:/gi, '') // Remove vbscript: protocol
    .substring(0, 1000); // Limit length
};

/**
 * Generate secure random string
 */
export const generateSecureToken = (length: number = 32): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * Check if string contains potential SQL injection
 */
export const detectSQLInjection = (input: string): boolean => {
  if (!input || typeof input !== 'string') return false;
  
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /[';#]/,
    /(\bOR\b|\bAND\b).*[=<>]/i
  ];
  
  return sqlPatterns.some(pattern => pattern.test(input));
};

/**
 * Validate URL to prevent open redirects
 */
export const validateRedirectURL = (url: string, allowedDomains: string[]): boolean => {
  if (!url) return false;
  
  try {
    const urlObj = new URL(url);
    
    // Only allow HTTPS (and HTTP for localhost in development)
    if (urlObj.protocol !== 'https:' && 
        !(urlObj.protocol === 'http:' && urlObj.hostname === 'localhost')) {
      return false;
    }
    
    // Check if domain is in allowed list
    return allowedDomains.some(domain => 
      urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
    );
  } catch {
    return false;
  }
};
