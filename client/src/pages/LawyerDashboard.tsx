
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth';
import EnhancedLawyerDashboard from '@/components/platform/EnhancedLawyerDashboard';
import { useToast } from '@/hooks/use-toast';

const LawyerDashboard = () => {
  const { user, loading, userType, profile, isLawyer } = useAuth();
  const [authChecked, setAuthChecked] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Redirect if not logged in or not a lawyer
  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/lawyer-signin');
        return;
      }
      
      // Small delay to ensure userType has been loaded
      const checkLawyerStatus = setTimeout(() => {
        if (!isLawyer()) {
          toast({
            title: "Access Restricted",
            description: "This area is only accessible to lawyer accounts. Your current type is: " + (userType || "unknown"),
            variant: "destructive",
          });
          navigate('/');
        }
        setAuthChecked(true);
      }, 500);
      
      return () => clearTimeout(checkLawyerStatus);
    }
  }, [user, loading, navigate, isLawyer, toast, userType]);

  if (loading || !authChecked) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your dashboard...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Additional safety check
  if (!user || !isLawyer()) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      <main className="flex-grow">
        <EnhancedLawyerDashboard />
      </main>
      <Footer />
    </div>
  );
};

export default LawyerDashboard;
