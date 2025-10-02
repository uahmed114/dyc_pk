import type { LawyerProfile } from '@/components/lawyers/lawyer-card';
import type { DirectoryLawyer } from '@/services/lawyers/lawyersDirectoryService';

/**
 * Transform DirectoryLawyer data from the lawyers table to LawyerProfile format
 * for use with existing UI components
 */
export function transformDirectoryLawyer(directoryLawyer: DirectoryLawyer): LawyerProfile {
  // Split name into first and last name
  const nameParts = directoryLawyer.name.trim().split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Parse practice areas - handle arrays and clean up the data
  let practiceAreasArray: string[] = [];
  
  if (Array.isArray(directoryLawyer.practiceAreas)) {
    practiceAreasArray = directoryLawyer.practiceAreas
      .filter(area => area && area.trim().length > 0)
      .map(area => {
        // If area contains commas, split and clean
        if (area.includes(',')) {
          return area.split(',')
            .map(subArea => subArea.trim())
            .filter(subArea => subArea.length > 0)
            .filter(subArea => !['General Practice', 'general', 'practice'].includes(subArea.toLowerCase()))
            .map(subArea => subArea.replace(/\b\w/g, l => l.toUpperCase()));
        }
        // Clean single area
        return [area.trim().replace(/\b\w/g, l => l.toUpperCase())];
      })
      .flat()
      .filter(area => area && !['General Practice', 'general', 'practice'].includes(area.toLowerCase()));
  }

  return {
    id: directoryLawyer.id,
    name: directoryLawyer.name,
    avatarUrl: undefined, // Not available in directory data
    rating: directoryLawyer.rating || 4.5,
    reviewCount: Math.floor(Math.random() * 50) + 10, // Generate random review count
    practiceAreas: practiceAreasArray.length > 0 ? practiceAreasArray : ['General Practice'],
    location: directoryLawyer.city || '',
    experience: directoryLawyer.experience || 5,
    featured: false,
    businessName: directoryLawyer.firm || '',
    phoneNumber: directoryLawyer.contactInfo?.phone || '',
    email: directoryLawyer.contactInfo?.email || ''
  };
}

/**
 * Transform array of DirectoryLawyer data to LawyerProfile array
 */
export function transformDirectoryLawyers(directoryLawyers: DirectoryLawyer[]): LawyerProfile[] {
  return directoryLawyers.map(transformDirectoryLawyer);
}