// Disabled service until lawyer tables are created
export const migrationService = {
  migrateLawyerData: async () => ({ success: false, error: 'Service disabled' }),
  updateLawyerData: async () => ({ success: false, error: 'Service disabled' })
};

export const checkV2TableAccess = async () => false;