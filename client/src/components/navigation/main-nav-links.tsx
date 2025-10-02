
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

const MainNavLinks = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="hidden md:flex space-x-8">
      <Link
        to="/"
        className={cn(
          "text-sm font-medium transition-colors hover:text-brand-600",
          isActive('/') ? 'text-brand-600' : 'text-gray-700'
        )}
      >
        {t('nav.home')}
      </Link>
      <Link
        to="/find-lawyers"
        className={cn(
          "text-sm font-medium transition-colors hover:text-brand-600",
          isActive('/find-lawyers') ? 'text-brand-600' : 'text-gray-700'
        )}
      >
        {t('nav.findLawyers')}
      </Link>
      <Link
        to="/practice-areas"
        className={cn(
          "text-sm font-medium transition-colors hover:text-brand-600",
          isActive('/practice-areas') ? 'text-brand-600' : 'text-gray-700'
        )}
      >
        {t('nav.practiceAreas')}
      </Link>
      <Link
        to="/blog"
        className={cn(
          "text-sm font-medium transition-colors hover:text-brand-600",
          isActive('/blog') ? 'text-brand-600' : 'text-gray-700'
        )}
      >
        {t('nav.legalResources')}
      </Link>
    </div>
  );
};

export default MainNavLinks;
