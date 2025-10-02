
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { practiceAreasService, PracticeArea } from '@/services/practiceAreas/practiceAreasService';
import { getIcon } from '@/utils/practice-area-icons';
import { getCommonIssues } from '@/data/common-legal-issues';
import { useTranslation } from 'react-i18next';

const PracticeAreasSection = () => {
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const loadPracticeAreas = async () => {
      try {
        setLoading(true);
        const data = await practiceAreasService.fetchPracticeAreas();
        // Show first 8 practice areas for the homepage
        setPracticeAreas(data.slice(0, 8));
      } catch (err) {
        console.error('Failed to load practice areas:', err);
        setError('Failed to load practice areas. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadPracticeAreas();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{t('home.practice.heading')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('home.practice.loading')}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{t('home.practice.heading')}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('home.practice.error')}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">{t('home.practice.heading')}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('home.practice.subtitle')}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {practiceAreas.map((area) => {
            const IconComponent = getIcon(area.name);
            const commonIssues = getCommonIssues(area.name);
            const shortDescription = commonIssues.slice(0, 2).join(', ') + ', ' + t('home.practice.andMore');
            
            return (
              <Link 
                key={area.id} 
                to={`/practice-areas/${area.slug}`}
                className="block p-6 border rounded-lg hover:shadow-md transition-shadow bg-white hover:border-brand-300"
              >
                <div className="flex items-start">
                  <div className="bg-brand-100 p-3 rounded-full mr-4">
                    <IconComponent className="h-6 w-6 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{area.name}</h3>
                    <p className="text-sm text-gray-600">
                      {area.description || shortDescription}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        
        <div className="text-center mt-10">
          <Link to="/practice-areas" className="text-brand-600 hover:text-brand-800 font-medium">
            {t('home.practice.viewAll')}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PracticeAreasSection;
