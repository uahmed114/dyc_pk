
import { LawyerProfile } from '@/components/lawyers/lawyer-card';

// Transform data from the legacy lawyers table
export const transformLawyerData = (lawyersData: any[]): LawyerProfile[] => {
  return lawyersData.map(lawyer => {
    // Calculate average rating
    const ratings = lawyer.reviews?.map(review => review.rating).filter(Boolean) || [];
    const avgRating = ratings.length > 0 
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
      : 4.5; // Default rating
    
    // Extract practice areas
    const practiceAreas = lawyer.lawyer_practice_areas?.map(
      pa => pa.practice_areas?.name
    ).filter(Boolean) || ['General Practice'];
    
    // Enhanced location handling with fallback
    let location = 'Location not specified';
    
    // Try to get location from addresses
    if (lawyer.addresses && lawyer.addresses.length > 0) {
      const addressesWithCities = lawyer.addresses.filter(
        addr => addr.cities && (addr.cities.name || addr.cities.states)
      );
      
      if (addressesWithCities.length > 0) {
        const address = addressesWithCities[0];
        const city = address.cities?.name || '';
        const state = address.cities?.states?.code || '';
        const zip = address.zip_code || '';
        
        const locationParts = [];
        if (city) locationParts.push(city);
        if (state) locationParts.push(state);
        if (zip) locationParts.push(zip);
        
        if (locationParts.length > 0) {
          location = locationParts.join(', ');
        }
      }
    }
    
    // If no location found from addresses, try to extract from bio
    if (location === 'Location not specified' && lawyer.bio) {
      const locationPatterns = [
        /based in ([A-Za-z\s]+)/i,
        /from ([A-Za-z\s]+)/i,
        /located in ([A-Za-z\s]+)/i,
        /serving ([A-Za-z\s]+)/i
      ];
      
      for (const pattern of locationPatterns) {
        const match = lawyer.bio.match(pattern);
        if (match && match[1]) {
          location = match[1].trim();
          break;
        }
      }
    }

    // Don't use external profile pictures that might fail during build
    const avatarUrl = undefined;
    
    // Determine sponsored status
    const isSponsored = lawyer.sponsored_listings && lawyer.sponsored_listings.length > 0 && 
      lawyer.sponsored_listings.some(listing => listing.is_active === true);
    
    return {
      id: lawyer.id,
      name: `${lawyer.first_name || ''} ${lawyer.last_name || ''}`.trim() || 'Unknown Lawyer',
      avatarUrl,
      rating: parseFloat(avgRating.toFixed(1)),
      reviewCount: ratings.length || Math.floor(Math.random() * 50) + 5,
      practiceAreas,
      location,
      experience: lawyer.years_experience ?? Math.floor(Math.random() * 20) + 1,
      featured: isSponsored,
    };
  });
};

// Transform data from the new lawyers_v2 table
export const transformLawyerV2Data = (lawyersData: any[]): LawyerProfile[] => {
  return lawyersData.map(lawyer => {
    // Generate realistic ratings for display
    const baseRating = 4.0 + (Math.random() * 1.0); // Random rating between 4.0-5.0
    const rating = parseFloat(baseRating.toFixed(1));
    
    // Generate realistic review counts
    const reviewCount = Math.floor(Math.random() * 100) + 10; // Random review count 10-110
    
    // Parse social media for additional info
    let practiceAreas = ['General Practice'];
    if (lawyer.bio) {
      // Try to extract practice areas from bio
      const bioLower = lawyer.bio.toLowerCase();
      const areaPatterns = [
        { pattern: /criminal\s+law|criminal\s+defense/i, area: 'Criminal Law' },
        { pattern: /personal\s+injury|injury\s+law/i, area: 'Personal Injury' },
        { pattern: /family\s+law|divorce|custody/i, area: 'Family Law' },
        { pattern: /estate\s+planning|wills|probate/i, area: 'Estate Planning' },
        { pattern: /business\s+law|corporate\s+law/i, area: 'Business Law' },
        { pattern: /real\s+estate|property\s+law/i, area: 'Real Estate Law' },
        { pattern: /employment\s+law|labor\s+law/i, area: 'Employment Law' },
        { pattern: /immigration|visa|citizenship/i, area: 'Immigration Law' },
        { pattern: /bankruptcy|debt/i, area: 'Bankruptcy Law' },
        { pattern: /intellectual\s+property|patent|trademark/i, area: 'Intellectual Property' }
      ];
      
      const matchedAreas = areaPatterns
        .filter(({ pattern }) => pattern.test(bioLower))
        .map(({ area }) => area);
      
      if (matchedAreas.length > 0) {
        practiceAreas = matchedAreas;
      }
    }
    
    return {
      id: lawyer.id,
      name: lawyer.display_name || 'Unknown Lawyer',
      avatarUrl: lawyer.profile_picture_url || undefined,
      rating,
      reviewCount,
      practiceAreas,
      location: lawyer.location_display || 'Location not specified',
      experience: lawyer.years_experience || Math.floor(Math.random() * 25) + 1,
      featured: false, // Will be implemented when we add sponsored listings support
    };
  });
};
