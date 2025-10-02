
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/auth/useAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  validateEmailEnhanced, 
  validateName, 
  validatePassword,
  enhancedRateLimit,
  logSecurityEvent
} from '@/utils/security-enhanced';

export const SecureEmailSignUpForm = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Enhanced validation
    if (!validateName(formData.firstName)) {
      newErrors.firstName = 'Invalid first name';
    }
    
    if (!validateName(formData.lastName)) {
      newErrors.lastName = 'Invalid last name';
    }
    
    if (!validateEmailEnhanced(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.errors[0];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Rate limiting check
    const clientId = `${formData.email}_${Date.now()}`;
    if (!enhancedRateLimit.check(`signup_${clientId}`, 3, 300000)) { // 3 attempts per 5 minutes
      logSecurityEvent('signup_rate_limit_exceeded', undefined, { email: formData.email });
      toast({
        title: "Too Many Attempts",
        description: "Please wait 5 minutes before trying again.",
        variant: "destructive",
      });
      return;
    }

    if (!validateForm()) {
      logSecurityEvent('signup_validation_failed', undefined, { 
        email: formData.email,
        errors: Object.keys(errors)
      });
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('Starting signup process with data:', {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        userType: 'client'
      });
      
      logSecurityEvent('signup_attempt_started', undefined, { email: formData.email });
      
      // Fix: Pass all 5 required arguments to signUp
      await signUp(formData.email, formData.password, formData.firstName, formData.lastName, 'client');
      
      console.log('Signup completed successfully');
      logSecurityEvent('signup_completed', undefined, { email: formData.email });
      
      // Redirect to main page after successful signup
      navigate('/');
      
    } catch (error) {
      console.error('Sign up error details:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      logSecurityEvent('signup_error', undefined, { 
        email: formData.email,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      toast({
        title: "Sign Up Failed",
        description: error instanceof Error ? error.message : "An error occurred during sign up.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">First Name</Label>
          <Input
            id="firstName"
            type="text"
            value={formData.firstName}
            onChange={handleInputChange('firstName')}
            placeholder="John"
            required
            maxLength={50}
            className={errors.firstName ? 'border-red-500' : ''}
          />
          {errors.firstName && (
            <p className="text-sm text-red-600 mt-1">{errors.firstName}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            type="text"
            value={formData.lastName}
            onChange={handleInputChange('lastName')}
            placeholder="Doe"
            required
            maxLength={50}
            className={errors.lastName ? 'border-red-500' : ''}
          />
          {errors.lastName && (
            <p className="text-sm text-red-600 mt-1">{errors.lastName}</p>
          )}
        </div>
      </div>
      
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange('email')}
          placeholder="john@example.com"
          required
          maxLength={254}
          className={errors.email ? 'border-red-500' : ''}
        />
        {errors.email && (
          <p className="text-sm text-red-600 mt-1">{errors.email}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange('password')}
          placeholder="••••••••"
          required
          maxLength={128}
          className={errors.password ? 'border-red-500' : ''}
        />
        {errors.password && (
          <p className="text-sm text-red-600 mt-1">{errors.password}</p>
        )}
        <p className="text-xs text-gray-600 mt-1">
          Must be at least 8 characters with uppercase, lowercase, number, and special character
        </p>
      </div>
      
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </Button>
    </form>
  );
};
