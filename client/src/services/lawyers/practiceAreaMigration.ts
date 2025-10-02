// Disabled service until lawyer tables are created
interface PracticeAreaMigrationResult {
  success: boolean;
  migratedCount?: number;
  error?: string;
}

export const migratePracticeAreas = async (): Promise<PracticeAreaMigrationResult> => {
  return { success: false, error: 'Service disabled' };
};