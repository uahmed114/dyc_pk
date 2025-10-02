// Disabled service until lawyer tables are created
export interface GenderDetectionResult {
  lawyer_id: string;
  gender: string | null;
  confidence: number;
  source: string;
}

export interface GenderDetectionBatchResult {
  processed: number;
  successful: number;
  failed: number;
  results: GenderDetectionResult[];
}

export const processBatchGenderDetection = async (): Promise<GenderDetectionBatchResult> => {
  return {
    processed: 0,
    successful: 0,
    failed: 0,
    results: []
  };
};

export const getGenderDetectionStats = async () => {
  return {
    total: 0,
    withGender: 0,
    withoutGender: 0,
    male: 0,
    female: 0,
    percentageComplete: 0
  };
};

export const processAllLawyersGenderDetection = async () => {
  return {
    totalProcessed: 0,
    totalSuccessful: 0,
    totalFailed: 0,
    completed: true
  };
};