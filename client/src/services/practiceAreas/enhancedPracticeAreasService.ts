// Disabled service until lawyer tables are created

export interface EnhancedPracticeArea {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count?: number;
  source: 'static' | 'bio_extracted';
}

export interface PaginationResult<T> {
  data: T[];
  total: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
}

export const enhancedPracticeAreasService = {
  async fetchAllPracticeAreas(): Promise<EnhancedPracticeArea[]> {
    return [];
  },

  async fetchPracticeAreasWithPagination(
    page: number = 1,
    pageSize: number = 20,
    source: 'all' | 'static' | 'bio_extracted' = 'all'
  ): Promise<PaginationResult<EnhancedPracticeArea>> {
    return {
      data: [],
      total: 0,
      pageSize,
      currentPage: page,
      totalPages: 0
    };
  },

  async findPracticeArea(identifier: string): Promise<EnhancedPracticeArea | null> {
    return null;
  }
};