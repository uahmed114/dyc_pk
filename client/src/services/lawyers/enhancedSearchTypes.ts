
export interface EnhancedSearchFilters {
  searchTerm?: string;
  locationTerm?: string;
  practiceAreaIds?: string[];
  practiceAreaNames?: string[]; // New field for bio-extracted practice areas
  stateCodes?: string[]; // New field for state filtering
  experienceMin?: number;
  experienceMax?: number;
  gender?: string;
  limit?: number;
  offset?: number;
}
