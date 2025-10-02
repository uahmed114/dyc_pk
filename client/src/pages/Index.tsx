
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import HeroSearch from '@/components/hero-search';
import PracticeAreasSection from '@/components/practice-areas-section';
import TopRatedLawyersSection from '@/components/home/top-rated-lawyers-section';
import WhyChooseUsSection from '@/components/why-choose-us-section';
import HowItWorks from '@/components/how-it-works';
import Testimonials from '@/components/testimonials';
import CTASection from '@/components/home/cta-section';
import LatestLegalInsights from '@/components/home/latest-legal-insights';
import { BannerAd } from '@/components/ads/BannerAd';

const Index = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Drop Your Case.pk - Legal Directory",
    "description": "Find qualified lawyers and attorneys in your area. Free lawyer directory with verified profiles, practice areas, and reviews.",
    "url": "https://dropyourcase.com",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://dropyourcase.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{t('seo.home.title')}</title>
        <meta name="description" content={t('seo.home.description')} />
        <meta name="keywords" content="lawyers near me, find attorney, legal directory, law firms, legal help, lawyer search, attorneys near me, legal services" />
        
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col">
        <MainNav />
        
        <main className="flex-grow">
          {/* Hero Section with Search */}
          <HeroSearch />
          
          {/* Top Banner Ad */}
          <BannerAd position="top" page="home" />
          
          {/* Why Choose Us Section */}
          <WhyChooseUsSection />
          
          {/* Latest Legal Insights */}
          <LatestLegalInsights />
          
          {/* Middle Banner Ad */}
          <BannerAd position="middle" page="home" />
          
          {/* Top Rated Lawyers */}
          <TopRatedLawyersSection />
          
          {/* Practice Areas */}
          <PracticeAreasSection />
          
          {/* How It Works */}
          <HowItWorks />
          
          {/* Testimonials */}
          <Testimonials />
          
          {/* Bottom Banner Ad */}
          <BannerAd position="bottom" page="home" />
          
          {/* Call to Action */}
          <CTASection />
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default Index;
