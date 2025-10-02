
// Disabled service until lawyer tables are created
export const practiceAreaSyncService = {
  extractPracticeAreas: async () => [],
  standardizePracticeAreas: async () => ({ success: false, error: 'Service disabled' }),
  getPracticeAreasForLawyers: async () => [],
  filterLawyersByBioPracticeAreas: async () => [],
  getExtractedPracticeAreas: async () => [],
  cleanPracticeAreaText: () => null,
  generateSlug: () => ''
};
