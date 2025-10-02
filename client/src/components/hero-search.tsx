
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Users, Shield, Star, CheckCircle, Clock, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import heroImage from '@/assets/hero-legal-consultation.jpg';
import { useTranslation } from 'react-i18next';

const HeroSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.append('issue', searchTerm.trim());
    if (location.trim()) params.append('location', location.trim());
    
    navigate(`/find-lawyers?${params.toString()}`);
  };

  return (
    <section className="relative bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 text-white py-20">
      {/* Hero background image */}
      <div className="absolute inset-0 opacity-20">
        <img 
          src={heroImage} 
          alt="Professional legal consultation" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-brand-900/60"></div>
      </div>
      
      <div className="container relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left column - Text content */}
          <div className="text-left">
            {/* Trust signals */}
            <div className="flex items-center gap-6 mb-6 text-sm text-brand-200 flex-wrap">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>{t('hero.verifiedLawyers')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{t('hero.legalProfessionalsCount')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span>{t('hero.rating')}</span>
              </div>
            </div>

            {/* Main headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              {t('hero.headlineMain')}
              <span className="block text-brand-200">{t('hero.headlineSub')}</span>
            </h1>
            
            <p className="text-xl text-brand-100 mb-8 max-w-xl">
              {t('hero.description')}
            </p>
            
            {/* Key benefits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span className="text-brand-100">{t('hero.benefitFreeDirectory')}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-green-400" />
                <span className="text-brand-100">{t('hero.benefitQuickResponse')}</span>
              </div>
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-green-400" />
                <span className="text-brand-100">{t('hero.benefitTopRated')}</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-green-400" />
                <span className="text-brand-100">{t('hero.benefitVerifiedCreds')}</span>
              </div>
            </div>
          </div>
          
          {/* Right column - Search form */}
          <div className="lg:pl-8">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 mb-6">
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold mb-4 text-white">{t('hero.formTitle')}</h2>
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Input
                        type="text"
                        placeholder={t('hero.searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white/90 border-white/30 text-gray-900 placeholder:text-gray-500 h-12"
                      />
                    </div>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Input
                        type="text"
                        placeholder={t('hero.locationPlaceholder')}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-10 bg-white/90 border-white/30 text-gray-900 placeholder:text-gray-500 h-12"
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    size="lg"
                    className="w-full bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg font-semibold"
                  >
                    {t('hero.cta')}
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            {/* Quick stats */}
            <div className="text-center text-brand-200">
              <p className="text-lg">
                <span className="font-semibold text-yellow-400">500+</span> {t('hero.stats')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSearch;
