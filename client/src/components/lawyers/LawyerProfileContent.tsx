
import React from 'react';
import { LawyerProfile } from '@/components/lawyers/lawyer-card';
import LawyerProfileHeader from '@/components/lawyers/LawyerProfileHeader';
import LawyerAboutSection from '@/components/lawyers/LawyerAboutSection';
import LawyerPracticeAreasSection from '@/components/lawyers/LawyerPracticeAreasSection';
import LawyerReviewsSection from '@/components/lawyers/LawyerReviewsSection';
import LawyerContactInfoSection from '@/components/lawyers/LawyerContactInfoSection';

import LawyerEducationSection from '@/components/lawyers/LawyerEducationSection';
import LawyerWorkExperienceSection from '@/components/lawyers/LawyerWorkExperienceSection';
import LawyerAwardsSection from '@/components/lawyers/LawyerAwardsSection';
import LawyerExternalReviewsSection from '@/components/lawyers/LawyerExternalReviewsSection';
import LawyerProfessionalInfoSection from '@/components/lawyers/LawyerProfessionalInfoSection';

interface LawyerProfileContentProps {
  lawyer: LawyerProfile;
  rawLawyerData: any;
  bioExtractions: any[];
  detailedEducation: any[];
  detailedWorkHistory: any[];
}

const LawyerProfileContent: React.FC<LawyerProfileContentProps> = ({
  lawyer,
  rawLawyerData,
  bioExtractions,
  detailedEducation,
  detailedWorkHistory
}) => {
  // Process location data
  let locationCoords: {lng: number, lat: number} | null = null;
  let locationAddress: string | undefined = undefined;
  let locationLabel: string | undefined = undefined;
  let fullAddress: string | undefined = undefined;
  let fallbackAddress: string | undefined = undefined;

  if (rawLawyerData) {
    if (rawLawyerData.location_display) {
      fullAddress = rawLawyerData.location_display;
      locationAddress = fullAddress;
      locationLabel = `${lawyer.name}'s Office`;
    } else {
      const addressParts = [];
      if (rawLawyerData.city) addressParts.push(rawLawyerData.city);
      if (rawLawyerData.state_code) addressParts.push(rawLawyerData.state_code);
      if (rawLawyerData.zip_code) addressParts.push(rawLawyerData.zip_code);
      
      if (addressParts.length > 0) {
        fullAddress = addressParts.join(', ');
        locationAddress = fullAddress;
        locationLabel = `${lawyer.name}'s Office`;
      }
    }
    
    const fallbackParts = [];
    if (rawLawyerData.city) fallbackParts.push(rawLawyerData.city);
    if (rawLawyerData.state_code) fallbackParts.push(rawLawyerData.state_code);
    if (fallbackParts.length > 0) {
      fallbackAddress = fallbackParts.join(', ');
    }
  }

  // Process bio and contact data
  const primaryBioExtraction = bioExtractions.length > 0 ? bioExtractions[0] : null;
  const bioText = primaryBioExtraction?.bio_text || rawLawyerData?.bio;

  const contactInfo = {
    phone: rawLawyerData?.phone_number,
    email: rawLawyerData?.email,
    website: rawLawyerData?.business_website
  };

  // Aggregate bio data
  const aggregatedBioData = bioExtractions.reduce((acc, extraction) => {
    return {
      education: [...(acc.education || []), ...(extraction.education || [])],
      work_history: [...(acc.work_history || []), ...(extraction.work_history || [])],
      awards: [...(acc.awards || []), ...(extraction.awards || [])],
      honors: [...(acc.honors || []), ...(extraction.honors || [])],
      certifications: [...(acc.certifications || []), ...(extraction.certifications || [])],
      publications: [...(acc.publications || []), ...(extraction.publications || [])],
      professional_associations: [...(acc.professional_associations || []), ...(extraction.professional_associations || [])],
      external_reviews: [...(acc.external_reviews || []), ...(extraction.external_reviews || [])],
      notable_cases: [...(acc.notable_cases || []), ...(extraction.notable_cases || [])],
      languages_spoken: [...new Set([...(acc.languages_spoken || []), ...(extraction.languages_spoken || [])])],
      bar_admissions: [...(acc.bar_admissions || []), ...(extraction.bar_admissions || [])]
    };
  }, {
    education: [],
    work_history: [],
    awards: [],
    honors: [],
    certifications: [],
    publications: [],
    professional_associations: [],
    external_reviews: [],
    notable_cases: [],
    languages_spoken: [],
    bar_admissions: []
  });

  // Clean bar admissions
  const cleanBarAdmissions = aggregatedBioData.bar_admissions.filter(admission => {
    const admissionText = typeof admission === 'object' ? admission.jurisdiction : admission;
    return admissionText && 
           !admissionText.toLowerCase().includes('attorney at') &&
           !admissionText.toLowerCase().includes('partner') &&
           !admissionText.toLowerCase().includes('associate') &&
           !admissionText.toLowerCase().includes('law firm') &&
           (admissionText.toLowerCase().includes('bar') ||
            admissionText.toLowerCase().includes('court') ||
            admissionText.toLowerCase().includes('admitted') ||
            admissionText.toLowerCase().includes('licensed'));
  });

  return (
    <main className="flex-grow bg-gray-50">
      <div className="bg-brand-700 text-white py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <LawyerProfileHeader lawyer={lawyer} />
          </div>
        </div>
      </div>
      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <LawyerAboutSection lawyer={lawyer} bio={bioText} />
            <LawyerEducationSection 
              education={aggregatedBioData.education} 
              detailedEducation={detailedEducation}
            />
            <LawyerWorkExperienceSection 
              workHistory={aggregatedBioData.work_history}
              detailedWorkHistory={detailedWorkHistory}
            />
            <LawyerAwardsSection 
              awards={aggregatedBioData.awards}
              honors={aggregatedBioData.honors}
              certifications={aggregatedBioData.certifications}
            />
            <LawyerProfessionalInfoSection 
              professional_associations={aggregatedBioData.professional_associations}
              publications={aggregatedBioData.publications}
              notable_cases={aggregatedBioData.notable_cases}
              languages_spoken={aggregatedBioData.languages_spoken}
              bar_admissions={cleanBarAdmissions}
            />
            <LawyerExternalReviewsSection externalReviews={aggregatedBioData.external_reviews} />
            <LawyerPracticeAreasSection lawyer={lawyer} />
            <LawyerReviewsSection lawyer={lawyer} />
          </div>
          <div className="space-y-6">
            <LawyerContactInfoSection 
              address={fullAddress || lawyer.location}
              fallback={fallbackAddress}
              phone={contactInfo.phone}
              email={contactInfo.email}
              website={contactInfo.website}
              businessName={lawyer.businessName}
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default LawyerProfileContent;
