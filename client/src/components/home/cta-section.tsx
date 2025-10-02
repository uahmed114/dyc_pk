
import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CTASection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 bg-brand-700 text-white">
      <div className="container text-center">
        <h2 className="text-3xl font-bold mb-4">{t('ctaHome.title')}</h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          {t('ctaHome.subtitle')}
        </p>
        <Link to="/find-lawyers">
          <Button size="lg" className="bg-white text-brand-700 hover:bg-gray-100">
            {t('ctaHome.button')}
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default CTASection;
