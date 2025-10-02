// Disabled hook until lawyer tables are created
export const useLawyerProfileData = () => {
  return {
    practiceAreas: [],
    loading: false,
    bioData: null,
    educationDetails: [],
    workExperience: [],
    refreshData: () => {}
  };
};