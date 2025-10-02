
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LawyerCard } from '@/components/lawyers/lawyer-card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { LoadingState } from './lawyers/loading-state';
import { EmptyState } from './lawyers/empty-state';
import { SectionHeader } from './lawyers/section-header';
import { useNearbyLawyers } from './lawyers/use-nearby-lawyers';

const TopRatedLawyersSection = () => {
  const { t } = useTranslation();
  const { lawyers, isLoading, getLocation, fetchNearbyLawyers } = useNearbyLawyers();

  useEffect(() => {
    const initializeLocation = async () => {
      try {
        console.log('Initializing location for lawyers section...');
        const coords = await getLocation();
        await fetchNearbyLawyers(coords);
        console.log('Lawyers section initialized successfully');
      } catch (error) {
        console.error('Error initializing lawyers section:', error);
      }
    };

    initializeLocation();
  }, []);

  return (
    <section className="py-16 bg-gray-50">
      <div className="container">
        <SectionHeader />
        
        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {lawyers.length > 0 ? (
              lawyers.map(lawyer => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
              ))
            ) : (
              <EmptyState />
            )}
          </div>
        )}
        
        <div className="text-center mt-10">
          <Link to="/find-lawyers">
            <Button>{t('home.topRated.viewMore')}</Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TopRatedLawyersSection;
