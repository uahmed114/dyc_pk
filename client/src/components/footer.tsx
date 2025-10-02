
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-gray-100 border-t">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4">Drop Your Case.pk</h3>
            <p className="text-sm text-gray-600 mb-4">
              {t('footer.tagline')}
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">{t('footer.forClients')}</h4>
            <ul className="space-y-2">
              <li><Link to="/find-lawyers" className="text-sm text-gray-600 hover:text-primary">{t('footer.findALawyer')}</Link></li>
              <li><Link to="/practice-areas" className="text-sm text-gray-600 hover:text-primary">{t('footer.practiceAreas')}</Link></li>
              <li><Link to="/blog" className="text-sm text-gray-600 hover:text-primary">{t('footer.legalResources')}</Link></li>
              <li><Link to="/faq" className="text-sm text-gray-600 hover:text-primary">{t('footer.faq')}</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">{t('footer.forLawyers')}</h4>
            <ul className="space-y-2">
              <li><Link to="/lawyer-sign-in" className="text-sm text-gray-600 hover:text-primary">{t('footer.join')}</Link></li>
              <li><Link to="/lawyer-sign-in" className="text-sm text-gray-600 hover:text-primary">{t('footer.login')}</Link></li>
              <li><Link to="/lawyer-resources" className="text-sm text-gray-600 hover:text-primary">{t('footer.resources')}</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">{t('footer.company')}</h4>
            <ul className="space-y-2">
              <li><Link to="/about-us" className="text-sm text-gray-600 hover:text-primary">{t('footer.aboutUs')}</Link></li>
              <li><Link to="/contact-us" className="text-sm text-gray-600 hover:text-primary">{t('footer.contact')}</Link></li>
              <li><Link to="/careers" className="text-sm text-gray-600 hover:text-primary">{t('footer.careers')}</Link></li>
              <li><Link to="/blog" className="text-sm text-gray-600 hover:text-primary">{t('footer.blog')}</Link></li>
              <li><Link to="/sitemap" className="text-sm text-gray-600 hover:text-primary">{t('footer.sitemap')}</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-600">
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </p>
          <div className="mt-4 md:mt-0 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link to="/terms" className="text-gray-600 hover:text-primary">{t('footer.terms')}</Link>
            <Link to="/privacy" className="text-gray-600 hover:text-primary">{t('footer.privacy')}</Link>
            <Link to="/cookies" className="text-gray-600 hover:text-primary">{t('footer.cookies')}</Link>
            <Link to="/disclaimer" className="text-gray-600 hover:text-primary">{t('footer.disclaimer')}</Link>
            <Link to="/editorial-policy" className="text-gray-600 hover:text-primary">{t('footer.editorial')}</Link>
            <Link to="/advertising-policy" className="text-gray-600 hover:text-primary">{t('footer.advertising')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
