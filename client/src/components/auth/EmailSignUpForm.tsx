
import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/contexts/auth';
import { UserType } from '@/types/profile';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { validateEmail, validatePassword, validateName } from '@/utils/security';
import { useSecurityContext } from '@/components/security/SecurityProvider';

const formSchema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(100, 'First name must be less than 100 characters')
    .refine(validateName, { message: 'First name contains invalid characters' }),
  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(100, 'Last name must be less than 100 characters')
    .refine(validateName, { message: 'Last name contains invalid characters' }),
  email: z.string()
    .email('Invalid email address')
    .refine(validateEmail, { message: 'Email address is invalid or potentially unsafe' }),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .refine((password) => {
      const validation = validatePassword(password);
      return validation.isValid;
    }, {
      message: 'Password must contain uppercase, lowercase, number, and special character'
    }),
  userType: z.enum(['client', 'lawyer'], {
    required_error: "You must select a user type",
  }),
});

const EmailSignUpForm = () => {
  const { signUp } = useAuth();
  const { checkRateLimit, logSecurityAction } = useSecurityContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      userType: 'client',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Rate limiting check
    if (!checkRateLimit('signup', 5)) {
      toast({
        variant: "destructive",
        title: "Too many attempts",
        description: "Please wait before trying to sign up again.",
      });
      logSecurityAction('signup_rate_limited', { email: values.email });
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp(
        values.email,
        values.password,
        values.firstName,
        values.lastName,
        values.userType as UserType
      );
      
      // Log successful signup
      logSecurityAction('signup_success', { 
        userType: values.userType,
        email: values.email 
      });
      
      toast({
        title: "Account created successfully",
        description: "Please check your email for confirmation.",
      });
      
      // Redirect based on user type
      if (values.userType === 'lawyer') {
        navigate('/lawyer-dashboard');
      } else {
        navigate('/');
      }
    } catch (error: any) {
      // Log failed signup
      logSecurityAction('signup_failed', { 
        email: values.email,
        error: error.message 
      });
      
      toast({
        variant: "destructive",
        title: "Sign up failed",
        description: error.message || "An error occurred during sign up.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="john.doe@example.com" {...field} />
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
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="userType"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>I am a:</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="client" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Client (looking for legal help)
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="lawyer" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Lawyer (offering legal services)
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
};

export default EmailSignUpForm;
