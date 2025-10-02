
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useAuth } from '@/contexts/auth';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import GoogleSignUpButton from '@/components/auth/GoogleSignUpButton';
import OrDivider from '@/components/auth/OrDivider';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
});

const LawyerSignIn = () => {
  const { user, signIn, signInWithGoogle, userType, isLawyer, profileLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already signed in - wait for profile to load before checking
  useEffect(() => {
    // Only check redirect when user is authenticated AND profile loading is complete
    if (user && !profileLoading) {
      if (isLawyer()) {
        // User is confirmed lawyer, redirect to dashboard
        navigate('/lawyer-dashboard');
      } else {
        // User is not a lawyer (or profile failed to load)
        // Show error and redirect to general sign-in
        toast({
          title: "Access restricted",
          description: "Your account is not registered as a lawyer. Please sign in with a lawyer account.",
          variant: "destructive",
        });
        navigate('/sign-in');
      }
    }
  }, [user, profileLoading, navigate, isLawyer, toast]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      await signIn(values.email, values.password);
      // After successful sign-in, the useEffect will handle redirection based on the user type
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast({
        title: "Sign in failed",
        description: error.message || "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      // Specify that this is a lawyer sign-in
      await signInWithGoogle('/lawyer-dashboard', 'lawyer');
    } catch (error: any) {
      console.error('Google sign in error:', error);
      toast({
        title: "Google sign in failed",
        description: error.message || "Failed to sign in with Google. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleJoinNetwork = () => {
    // Navigate to contact or application page
    navigate('/contact');
    toast({
      title: "Join our network",
      description: "Please fill out the form and our team will contact you shortly.",
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow flex items-center justify-center py-12 bg-gray-50">
        <div className="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">For Lawyers</h1>
            <p className="text-gray-600 mt-2">Sign in to manage your lawyer profile</p>
          </div>
          
          <GoogleSignUpButton onClick={handleGoogleSignIn} label="Sign in with Google" />
          
          <OrDivider />
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" {...field} />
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
              
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-6 text-center">
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={handleJoinNetwork}
            >
              Claim Your Profile Today
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              Not yet in our network? Join today to showcase your expertise.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default LawyerSignIn;
