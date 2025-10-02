
import { useToast } from '@/hooks/use-toast';
import { searchLawyers } from '@/services/lawyers/optimizedLawyerService';
import { practiceAreasService } from '@/services/practiceAreas/practiceAreasService';
import type { SearchResults } from '@/utils/search-utils';

export const useSearchOperations = (
  setIsLoading: (value: boolean) => void,
  setSearchResults: (results: SearchResults) => void
) => {
  const { toast } = useToast();

  const fetchAllLawyers = async () => {
    setIsLoading(true);
    try {
      // Fetch practice areas and lawyers in parallel
      const [practiceAreasResult, lawyersResult] = await Promise.all([
        practiceAreasService.fetchPracticeAreas(),
        searchLawyers({ limit: 50 }) // Load first 50 lawyers for initial display
      ]);
      
      setSearchResults({
        lawyers: lawyersResult.data,
        practiceAreas: practiceAreasResult
      });
      
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast({
        variant: "destructive",
        title: "Error Loading Lawyers",
        description: "Failed to load lawyer data. Please try again later."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      fetchAllLawyers();
      return;
    }
    
    setIsLoading(true);
    try {
      // Search for practice areas and lawyers in parallel
      const [practiceAreasResult, lawyersResult] = await Promise.all([
        practiceAreasService.fetchPracticeAreas(),
        searchLawyers({ 
          searchTerm: query.trim(),
          limit: 50 
        })
      ]);

      // Filter practice areas by search term
      const filteredPracticeAreas = practiceAreasResult.filter(area =>
        area.name.toLowerCase().includes(query.toLowerCase().trim())
      );
      
      setSearchResults({
        lawyers: lawyersResult.data,
        practiceAreas: filteredPracticeAreas
      });
      
    } catch (error) {
      console.error('Error performing search:', error);
      toast({
        variant: "destructive",
        title: "Search Error",
        description: "Failed to complete your search. Please try again later."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    performSearch,
    fetchAllLawyers
  };
};
