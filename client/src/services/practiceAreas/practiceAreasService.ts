// Disabled service until lawyer tables are created

export interface PracticeArea {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface PaginationResult<T> {
  data: T[];
  count: number;
  pageSize: number;
  page: number;
  totalPages: number;
}

export const practiceAreasService = {
  async fetchPracticeAreas(): Promise<PracticeArea[]> {
    return [];
  },
  
  async fetchPracticeAreaBySlug(slug: string): Promise<PracticeArea | null> {
    return null;
  },

  async fetchPracticeAreasWithPagination(
    page = 1, 
    pageSize = 9
  ): Promise<PaginationResult<PracticeArea>> {
    return {
      data: [],
      count: 0,
      page,
      pageSize,
      totalPages: 0
    };
  }
};