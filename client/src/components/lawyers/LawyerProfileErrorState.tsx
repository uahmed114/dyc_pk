
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

interface LawyerProfileErrorStateProps {
  error?: string | null;
}

const LawyerProfileErrorState: React.FC<LawyerProfileErrorStateProps> = ({ error }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      <div className="flex-grow flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
          <p className="text-gray-600 mb-8">
            {error || "We couldn't find the lawyer profile you're looking for."}
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LawyerProfileErrorState;
