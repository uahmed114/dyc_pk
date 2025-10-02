
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import GoogleSignUpButton from '@/components/auth/GoogleSignUpButton';
import { SecureEmailSignUpForm } from '@/components/auth/SecureEmailSignUpForm';
import OrDivider from '@/components/auth/OrDivider';

const SignUp = () => {
  const [error, setError] = useState('');

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <Card className="shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
              <CardDescription className="text-center">
                Enter your information to create an account
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded">
                  {error}
                </div>
              )}
              
              <GoogleSignUpButton />
              <OrDivider />
              <SecureEmailSignUpForm />
            </CardContent>
            
            <CardFooter className="justify-center">
              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link to="/sign-in" className="text-primary hover:underline">
                  Sign in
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

export default SignUp;
