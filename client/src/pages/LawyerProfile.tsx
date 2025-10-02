
import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { useLawyerFromTable } from '@/hooks/useLawyerFromTable';
import LawyerProfileLoadingState from '@/components/lawyers/LawyerProfileLoadingState';
import LawyerProfileErrorState from '@/components/lawyers/LawyerProfileErrorState';
import LawyerTableProfileContent from '@/components/lawyers/LawyerTableProfileContent';
import { ErrorBoundary } from '@/components/ui/error-boundary';

const LawyerProfilePageContent = () => {
  const { lawyerId } = useParams<{ lawyerId: string }>();
  
  console.log('🏃 LawyerProfile page loaded with lawyerId:', lawyerId);
  
  const {
    lawyer,
    rawData,
    loading: lawyerLoading,
    error
  } = useLawyerFromTable(lawyerId);

  // Show loading while fetching lawyer data
  if (lawyerLoading) {
    return <LawyerProfileLoadingState message="Loading lawyer profile..." />;
  }

  if (error || (!lawyer && !lawyerLoading)) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold mb-4 text-red-600">Lawyer Not Found</h2>
            <p className="text-gray-600 mb-4">
              {error || "The lawyer profile you're looking for could not be found."}
            </p>
            <p className="text-sm text-gray-500">
              Please check the URL or go back to search for lawyers.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!lawyer || !rawData) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold mb-4">Lawyer Profile</h2>
            <p className="text-gray-600 mb-4">
              Loading lawyer profile...
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>{lawyer.name} - Lawyer Profile | Drop Your Case</title>
        <meta name="description" content={`View ${lawyer.name}'s profile, practice areas, and contact information.`} />
      </Helmet>
      <MainNav />
      <LawyerTableProfileContent lawyer={lawyer} rawData={rawData} />
      <Footer />
    </div>
  );

};

const LawyerProfile = () => {
  return (
    <ErrorBoundary 
      fallback={
        <div className="min-h-screen flex flex-col">
          <MainNav />
          <div className="flex-grow flex items-center justify-center">
            <div className="text-center p-8">
              <h2 className="text-2xl font-bold mb-4 text-red-600">Profile Loading Error</h2>
              <p className="text-gray-600 mb-4">
                We encountered an issue loading this lawyer profile.
              </p>
              <p className="text-sm text-gray-500">
                This could be due to browser restrictions. Please try refreshing the page or using a different browser.
              </p>
            </div>
          </div>
          <Footer />
        </div>
      }
    >
      <LawyerProfilePageContent />
    </ErrorBoundary>
  );
};

export default LawyerProfile;
