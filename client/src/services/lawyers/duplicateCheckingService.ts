// Disabled service until lawyer tables are created
export const duplicateCheckingService = {
  checkForDuplicates: async () => ({ hasDuplicates: false, duplicates: [] }),
  removeDuplicates: async () => ({ success: false, error: 'Service disabled' })
};