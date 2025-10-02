
import React from 'react';
import { Loader2 } from 'lucide-react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

interface LawyerProfileLoadingStateProps {
  message: string;
}

const LawyerProfileLoadingState: React.FC<LawyerProfileLoadingStateProps> = ({ message }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-brand-600" />
          <p className="text-xl font-semibold">{message}</p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LawyerProfileLoadingState;
