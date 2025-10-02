import React from 'react';
import { Shield, Users, Clock, Award, CheckCircle, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import courthouseImage from '@/assets/courthouse-justice.jpg';
import legalTeamImage from '@/assets/legal-team-working.jpg';
import { useTranslation } from 'react-i18next';

const features = [
  {
    icon: Shield,
    title: "Verified Attorneys",
    description: "All lawyers in our directory are licensed and verified legal professionals with proven track records."
  },
  {
    icon: Users,
    title: "Extensive Network",
    description: "Access to over 10,000 qualified attorneys across all practice areas and geographic locations."
  },
  {
    icon: Clock,
    title: "Quick Connections",
    description: "Find and connect with the right attorney for your case within minutes, not days."
  },
  {
    icon: Award,
    title: "Top-Rated Lawyers",
    description: "Browse profiles of highly-rated attorneys with client reviews and detailed credentials."
  },
  {
    icon: CheckCircle,
    title: "No Hidden Costs",
    description: "Transparent information about attorney fees and consultation costs upfront."
  },
  {
    icon: Star,
    title: "Quality Assurance",
    description: "Rigorous vetting process ensures you're connected with competent legal professionals."
  }
];

const stats = [
  { number: "10,000+", label: "Verified Attorneys" },
  { number: "50+", label: "Practice Areas" },
  { number: "500+", label: "Cities Covered" },
  { number: "4.8/5", label: "Average Rating" }
];

const WhyChooseUsSection = () => {
  const { t } = useTranslation();

  const features = [
    {
      icon: Shield,
      title: t('home.why.features.verified.title'),
      description: t('home.why.features.verified.desc')
    },
    {
      icon: Users,
      title: t('home.why.features.network.title'),
      description: t('home.why.features.network.desc')
    },
    {
      icon: Clock,
      title: t('home.why.features.quick.title'),
      description: t('home.why.features.quick.desc')
    },
    {
      icon: Award,
      title: t('home.why.features.topRated.title'),
      description: t('home.why.features.topRated.desc')
    },
    {
      icon: CheckCircle,
      title: t('home.why.features.noHidden.title'),
      description: t('home.why.features.noHidden.desc')
    },
    {
      icon: Star,
      title: t('home.why.features.quality.title'),
      description: t('home.why.features.quality.desc')
    }
  ];

  const stats = [
    { number: "10,000+", label: t('home.why.stats.verified') },
    { number: "50+", label: t('home.why.stats.practiceAreas') },
    { number: "500+", label: t('home.why.stats.cities') },
    { number: "4.8/5", label: t('home.why.stats.rating') }
  ];
  return (
    <section className="py-20 bg-gray-50">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">{t('home.why.heading')}</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {t('home.why.subheading')}
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-brand-600 mb-2">
                {stat.number}
              </div>
              <div className="text-gray-600 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Left Column - Image */}
          <div className="relative">
            <img 
              src={courthouseImage} 
              alt="Professional courthouse and scales of justice" 
              className="w-full h-96 object-cover rounded-lg shadow-lg"
            />
            <div className="absolute inset-0 bg-brand-900/20 rounded-lg"></div>
          </div>

          {/* Right Column - Features */}
          <div className="space-y-6">
            <h3 className="text-3xl font-bold mb-8">{t('home.why.right.title')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="bg-brand-100 rounded-full p-2 flex-shrink-0">
                    <feature.icon className="h-5 w-5 text-brand-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Features */}
          <div className="space-y-6 lg:order-2">
            <h3 className="text-3xl font-bold mb-8">{t('home.why.bottom.title')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.slice(4, 6).map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="bg-brand-100 rounded-full p-2 flex-shrink-0">
                    <feature.icon className="h-5 w-5 text-brand-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Additional benefits */}
            <Card className="bg-white border-brand-200">
              <CardContent className="p-6">
                <h4 className="font-semibold text-lg mb-4">{t('home.why.apart.title')}</h4>
                <ul className="space-y-3">
                  <li className="flex items-center text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    {t('home.why.apart.item1')}
                  </li>
                  <li className="flex items-center text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    {t('home.why.apart.item2')}
                  </li>
                  <li className="flex items-center text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    {t('home.why.apart.item3')}
                  </li>
                  <li className="flex items-center text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                    {t('home.why.apart.item4')}
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Image */}
          <div className="relative lg:order-1">
            <img 
              src={legalTeamImage} 
              alt="Professional legal team working together" 
              className="w-full h-96 object-cover rounded-lg shadow-lg"
            />
            <div className="absolute inset-0 bg-brand-900/20 rounded-lg"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUsSection;