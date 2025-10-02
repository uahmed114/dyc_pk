
// Re-export all functionality from the refactored services for backward compatibility
export {
  extractLawyerBioData,
  type BioExtractionData,
  type BioExtractionRequest
} from './bioExtractionService';

export {
  batchExtractBioData
} from './bioBatchService';

export {
  getLawyerBioData,
  getAllBioExtractions,
  updateBioDataVerification
} from './bioDataService';
