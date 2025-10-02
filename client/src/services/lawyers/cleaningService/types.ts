
export interface CleanedPracticeArea {
  original: string;
  cleaned: string;
  confidence: number;
  reason: string;
}

export interface CleaningStats {
  total: number;
  accepted: number;
  rejected: number;
  normalized: number;
}
