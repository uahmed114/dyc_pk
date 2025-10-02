
export interface ExtractedBioData {
  practice_areas: string[];
  gender: string | null;
  years_experience: number | null;
  education: string[];
  detailed_education: any[];
  specializations: string[];
  firm_info: any;
  bio_text: string | null;
  work_history: string[];
  detailed_work_history: any[];
  awards: any[];
  certifications: any[];
  publications: any[];
  bar_admissions: any[];
  professional_associations: any[];
  external_reviews: any[];
  notable_cases: any[];
  languages_spoken: string[];
  honors: any[];
  confidence_score: number;
  metadata: any;
}

export interface ContactInfo {
  phone?: string;
  email?: string;
}

export interface Award {
  name: string;
}

export interface ProfessionalAssociation {
  name: string;
}

export interface BarAdmission {
  jurisdiction: string;
}

export interface ExternalReview {
  rating: number;
  text: string;
  source: string;
}

export interface DetailedEducation {
  institution_name: string;
  degree_type: string;
  graduation_year?: number;
}

export interface DetailedWorkHistory {
  company_name: string;
  position_title: string;
}
