// Disabled service until lawyer tables are created
export const databaseMappingService = {
  searchLawyersByCleanPracticeAreas: async () => ({ data: [], count: 0 }),
  getSearchCount: async () => 0,
  getAllPracticeAreas: async () => [],
  checkDataStatus: async () => ({ hasData: false, needsCleaning: false })
};