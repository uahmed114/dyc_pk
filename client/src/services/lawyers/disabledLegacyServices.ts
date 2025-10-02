// Temporary file to disable legacy services during refactoring

export const disabledLawyersTablePracticeAreaService = {
  getPracticeAreaStats: async () => ({ practice_areas: [] })
};

export const disabledPracticeAreaGroupingService = {
  groupPracticeAreas: async () => ({ success: false, error: 'Service disabled during refactoring' }),
  getExistingMappings: async () => []
};