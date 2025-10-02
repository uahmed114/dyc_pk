
import React from 'react';
import { useTranslation } from 'react-i18next';

export const EmptyState = () => {
  const { t } = useTranslation();
  return (
    <div className="text-center p-8 bg-white rounded-lg shadow-sm">
      <p className="text-gray-600">{t('home.topRated.empty')}</p>
    </div>
  );
};
