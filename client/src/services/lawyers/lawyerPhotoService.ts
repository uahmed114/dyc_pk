// Disabled service until lawyer tables are created
export interface LawyerPhoto {
  id: string;
  lawyer_id: string;
  photo_url: string;
  source_type: string;
  source_url: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export const fetchLawyerPhoto = async (lawyerV2Id: string): Promise<string | null> => {
  return null;
};

export const extractPhotoForLawyerV2 = async (
  lawyerV2Id: string, 
  sourceUrl: string, 
  sourceType: 'justia' | 'social_media'
) => {
  return { success: false, error: 'Service disabled' };
};

export const triggerBatchPhotoExtraction = async (): Promise<{ success: boolean; error?: string; results?: any }> => {
  return { success: false, error: 'Service disabled' };
};

export const verifyLawyerPhoto = async (photoId: string, isVerified: boolean): Promise<boolean> => {
  return false;
};

export const getAllLawyerPhotos = async (): Promise<LawyerPhoto[]> => {
  return [];
};