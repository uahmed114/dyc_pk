import React from 'react';
import { LawyerProfile } from '@/components/lawyers/lawyer-card';
import LawyerProfileHeader from '@/components/lawyers/LawyerProfileHeader';
import LawyerAboutSection from '@/components/lawyers/LawyerAboutSection';
import LawyerPracticeAreasSection from '@/components/lawyers/LawyerPracticeAreasSection';
import LawyerContactInfoSection from '@/components/lawyers/LawyerContactInfoSection';

import LawyerEducationTableSection from '@/components/lawyers/LawyerEducationTableSection';
import LawyerExperienceTableSection from '@/components/lawyers/LawyerExperienceTableSection';
import LawyerLanguagesSection from '@/components/lawyers/LawyerLanguagesSection';
import LawyerBarCouncilSection from '@/components/lawyers/LawyerBarCouncilSection';
import LawyerCourtsSection from '@/components/lawyers/LawyerCourtsSection';
import LawyerSpecializationSection from '@/components/lawyers/LawyerSpecializationSection';
import type { RawLawyerData } from '@/services/lawyers/lawyersTableService';

interface LawyerTableProfileContentProps {
  lawyer: LawyerProfile;
  rawData: RawLawyerData;
}

const LawyerTableProfileContent: React.FC<LawyerTableProfileContentProps> = ({
  lawyer,
  rawData
}) => {
  // Build full address for map
  const fullAddress = [rawData.city, rawData.state].filter(part => part && part.trim()).join(', ');
  
  // Extract all phone numbers
  const phoneNumbers = [
    rawData.phones_1,
    rawData.phones_2,
    rawData.phones_3,
    rawData.phones_4,
    rawData.phones_5,
    rawData.phones_6,
    rawData.phones_7,
    rawData.phones_8,
  ].filter(phone => phone && phone.trim() && phone !== '');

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
            <LawyerAboutSection lawyer={lawyer} bio={rawData.snippet} />
            
            {rawData.education && (
              <LawyerEducationTableSection education={rawData.education} />
            )}
            
            {rawData.experience && (
              <LawyerExperienceTableSection experience={rawData.experience} />
            )}
            
            {rawData.specialization && (
              <LawyerSpecializationSection specialization={rawData.specialization} />
            )}
            
            {rawData.languages && (
              <LawyerLanguagesSection languages={rawData.languages} />
            )}
            
            {rawData.bar_council && (
              <LawyerBarCouncilSection barCouncil={rawData.bar_council} />
            )}
            
            {rawData.practice_courts && (
              <LawyerCourtsSection courts={rawData.practice_courts} />
            )}
            
            <LawyerPracticeAreasSection lawyer={lawyer} />
          </div>
          <div className="space-y-6">
            <LawyerContactInfoSection 
              address={fullAddress || lawyer.location}
              phone={phoneNumbers[0]}
              businessName={rawData.firm}
              website={rawData.profile_url}
              phoneNumbers={phoneNumbers}
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default LawyerTableProfileContent;