
import { LawyerProfile } from '@/components/lawyers/lawyer-card';
import { PracticeArea } from '@/services/practiceAreas/practiceAreasService';

export const organizeLawyers = (lawyers: LawyerProfile[]): LawyerProfile[] => {
  // Sort non-sponsored lawyers by having pictures first, then rating
  const sortedNonSponsored = [...lawyers.filter(lawyer => !lawyer.featured)].sort((a, b) => {
    const aHasPicture = !!a.avatarUrl;
    const bHasPicture = !!b.avatarUrl;
    
    // First prioritize by having a picture
    if (aHasPicture && !bHasPicture) return -1;
    if (!aHasPicture && bHasPicture) return 1;
    
    // Then sort by rating
    return b.rating - a.rating;
  });
  
  // Handle sponsored lawyers separately
  const sponsoredLawyers = lawyers.filter(lawyer => lawyer.featured);
  
  // Select up to 2 sponsored lawyers, prioritizing those with pictures
  let selectedSponsored: LawyerProfile[] = [];
  if (sponsoredLawyers.length > 2) {
    const sortedSponsored = [...sponsoredLawyers].sort((a, b) => {
      const aHasPicture = !!a.avatarUrl;
      const bHasPicture = !!b.avatarUrl;
      
      if (aHasPicture && !bHasPicture) return -1;
      if (!aHasPicture && bHasPicture) return 1;
      return 0;
    });
    selectedSponsored = sortedSponsored.slice(0, 2);
  } else {
    selectedSponsored = sponsoredLawyers;
  }

  return [...selectedSponsored, ...sortedNonSponsored];
};

export type SearchResults = {
  lawyers: LawyerProfile[];
  practiceAreas: PracticeArea[];
};
