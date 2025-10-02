
import React from 'react';
import { useTranslation } from 'react-i18next';

export const SectionHeader = () => {
  const { t } = useTranslation();
  return (
    <div className="text-center mb-12">
      <h2 className="text-3xl font-bold mb-4">{t('home.topRated.header.title')}</h2>
      <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-2">
        {t('home.topRated.header.subtitle')}
      </p>
      <p className="text-gray-500 max-w-2xl mx-auto">
        {t('home.topRated.header.desc')}
      </p>
    </div>
  );
};
