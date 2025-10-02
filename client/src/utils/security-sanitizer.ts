import DOMPurify from 'dompurify';
import { validateName, sanitizeInput } from './security-enhanced';
import { detectSQLInjection } from './security';

// Content sanitization utilities
export const sanitizeHtmlContent = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button']
  });
};

export const sanitizePlainText = (text: string): string => {
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};

// Ad code validation
export const validateAdCode = (adCode: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Basic length check
  if (!adCode || adCode.trim().length === 0) {
    errors.push('Ad code cannot be empty');
    return { isValid: false, errors };
  }
  
  if (adCode.length > 10000) {
    errors.push('Ad code too long (max 10,000 characters)');
  }
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /document\.write/gi,
    /eval\s*\(/gi,
    /javascript:\s*[^;]*/gi,
    /on\w+\s*=/gi, // onclick, onload, etc.
    /<script[^>]*>(?!.*googlesyndication|.*google|.*adsystem)/gi,
    /window\.location/gi,
    /document\.cookie/gi
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(adCode)) {
      errors.push('Ad code contains potentially malicious content');
      break;
    }
  }
  
  // Allow only specific ad networks
  const allowedAdNetworks = [
    'googlesyndication.com',
    'google.com',
    'adsystem.com',
    'amazon-adsystem.com',
    'facebook.com',
    'media.net'
  ];
  
  const hasAllowedNetwork = allowedAdNetworks.some(network => 
    adCode.includes(network) || adCode.includes('data-ad-client') || adCode.includes('data-ad-slot')
  );
  
  if (!hasAllowedNetwork && adCode.includes('script')) {
    errors.push('Ad code must be from approved ad networks');
  }
  
  return { isValid: errors.length === 0, errors };
};

// Blog post validation
export const validateBlogPost = (data: {
  title: string;
  content: string;
  excerpt?: string;
  author?: string;
  category?: string;
  slug: string;
  meta_title?: string;
  meta_description?: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Title validation
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Title is required');
  } else if (data.title.length > 200) {
    errors.push('Title too long (max 200 characters)');
  }
  
  // Content validation
  if (!data.content || data.content.trim().length === 0) {
    errors.push('Content is required');
  } else if (data.content.length > 50000) {
    errors.push('Content too long (max 50,000 characters)');
  }
  
  // SQL injection check
  if (detectSQLInjection(data.title) || detectSQLInjection(data.content)) {
    errors.push('Content contains potentially malicious code');
  }
  
  // Slug validation
  if (!data.slug || !/^[a-z0-9-]+$/.test(data.slug)) {
    errors.push('Slug must contain only lowercase letters, numbers, and hyphens');
  }
  
  // Optional field validation
  if (data.excerpt && data.excerpt.length > 500) {
    errors.push('Excerpt too long (max 500 characters)');
  }
  
  if (data.author && !validateName(data.author)) {
    errors.push('Author name contains invalid characters');
  }
  
  if (data.meta_title && data.meta_title.length > 60) {
    errors.push('Meta title too long (max 60 characters)');
  }
  
  if (data.meta_description && data.meta_description.length > 160) {
    errors.push('Meta description too long (max 160 characters)');
  }
  
  return { isValid: errors.length === 0, errors };
};

// URL validation for featured images
export const validateImageUrl = (url: string): boolean => {
  if (!url) return true; // Optional field
  
  try {
    const urlObj = new URL(url);
    const allowedProtocols = ['http:', 'https:'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    
    if (!allowedProtocols.includes(urlObj.protocol)) {
      return false;
    }
    
    const pathname = urlObj.pathname.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => pathname.endsWith(ext));
    
    return hasValidExtension;
  } catch {
    return false;
  }
};

// Generate CSRF token
export const generateCSRFToken = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Validate CSRF token
export const validateCSRFToken = (token: string, sessionToken: string): boolean => {
  return token === sessionToken && token.length === 64;
};