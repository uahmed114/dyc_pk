import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { useAuth } from '@/contexts/auth';
import { useToast } from '@/hooks/use-toast';
import SignInForm from '@/components/auth/SignInForm';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import OrDivider from '@/components/auth/OrDivider';

const SignIn = () => {
  const navigate = useNavigate();
  const { signIn, user, isClient, isLawyer } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      if (isLawyer()) {
        // If user is a lawyer, redirect to the lawyer portal
        toast({
          title: "Lawyer account detected",
          description: "Please use the Lawyer Portal to access your lawyer account.",
          variant: "destructive",
        });
        navigate('/lawyer-signin');
      } else {
        // Handle redirect after successful sign-in
        const redirectTo = searchParams.get('redirect');
        const checkout = searchParams.get('checkout');
        
        if (redirectTo && checkout === 'true') {
          // Redirect to plans page with checkout parameter
          navigate(`/${redirectTo}?checkout=true`);
        } else if (redirectTo) {
          navigate(`/${redirectTo}`);
        } else {
          navigate('/');
        }
      }
    }
  }, [user, navigate, isLawyer, isClient, toast, searchParams]);

  const onSubmit = async (values: any) => {
    setIsLoading(true);
    setError('');
    
    try {
      await signIn(values.email, values.password);
      // Redirection will be handled by the useEffect
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
      console.error('Sign in error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <Card className="shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center">Sign in to your account</CardTitle>
              <CardDescription className="text-center">
                {searchParams.get('checkout') === 'true' 
                  ? "Sign in to subscribe to our Basic plan"
                  : "Enter your email and password below to sign in"
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <SignInForm 
                onSubmit={onSubmit} 
                error={error} 
                isLoading={isLoading} 
              />
              
              <OrDivider />
              
              <GoogleSignInButton 
                userType="client"
                isGoogleLoading={isGoogleLoading}
                setIsGoogleLoading={setIsGoogleLoading}
              />
            </CardContent>
            
            <CardFooter className="justify-center">
              <div className="text-center text-sm">
                Don't have an account?{" "}
                <Link 
                  to={`/signup${searchParams.get('checkout') ? '?checkout=true' : ''}`} 
                  className="text-primary hover:underline"
                >
                  Sign up
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SignIn;
