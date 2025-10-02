
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from 'react-router-dom';
import { validateEmail, validatePassword, rateLimit } from '@/utils/security';

// Enhanced form validation schema with security measures
const formSchema = z.object({
  email: z.string()
    .min(1, "Email is required")
    .max(254, "Email is too long")
    .refine(validateEmail, "Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .refine((password) => {
      const validation = validatePassword(password);
      return validation.isValid;
    }, "Password does not meet security requirements"),
  rememberMe: z.boolean().default(false)
});

type FormValues = z.infer<typeof formSchema>;

interface SignInFormProps {
  onSubmit: (values: FormValues) => Promise<void>;
  error?: string;
  isLoading: boolean;
}

const SignInForm = ({ onSubmit, error, isLoading }: SignInFormProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    },
  });

  const handleSubmit = async (values: FormValues) => {
    // Rate limiting check
    const clientId = `signin_${values.email}`;
    if (!rateLimit.check(clientId, 5, 15 * 60 * 1000)) {
      form.setError('root', {
        message: 'Too many sign-in attempts. Please try again in 15 minutes.'
      });
      return;
    }

    try {
      await onSubmit(values);
      // Reset rate limit on successful sign-in
      rateLimit.reset(clientId);
    } catch (err) {
      // Don't reset rate limit on failed attempts
      throw err;
    }
  };

  // Get password validation errors for display
  const passwordValue = form.watch('password');
  const passwordValidation = passwordValue ? validatePassword(passwordValue) : { isValid: true, errors: [] };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {(error || form.formState.errors.root) && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded text-sm">
            {form.formState.errors.root?.message || error}
          </div>
        )}
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input 
                  placeholder="name@example.com" 
                  {...field} 
                  disabled={isLoading}
                  autoComplete="email"
                  type="email"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  {...field} 
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </FormControl>
              <FormMessage />
              {passwordValue && !passwordValidation.isValid && (
                <div className="text-sm text-red-600 mt-1">
                  <p className="font-medium">Password requirements:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    {passwordValidation.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </FormItem>
          )}
        />
        
        <div className="flex items-center justify-between">
          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2 space-y-0">
                <FormControl>
                  <Checkbox 
                    checked={field.value} 
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormLabel className="text-sm cursor-pointer">Remember me</FormLabel>
              </FormItem>
            )}
          />
          
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </Form>
  );
};

export default SignInForm;
