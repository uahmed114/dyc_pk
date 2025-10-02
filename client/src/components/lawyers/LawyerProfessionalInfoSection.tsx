
import React from "react";
import { Users, FileText, Scale, Globe, Award } from "lucide-react";

interface ProfessionalInfo {
  professional_associations: any[];
  publications: any[];
  notable_cases: any[];
  languages_spoken: string[];
  bar_admissions: any[];
}

interface Props extends ProfessionalInfo {}

const LawyerProfessionalInfoSection: React.FC<Props> = ({ 
  professional_associations, 
  publications, 
  notable_cases, 
  languages_spoken,
  bar_admissions 
}) => {
  // Filter bar admissions to ensure they don't contain work experience
  const cleanBarAdmissions = bar_admissions.filter(admission => {
    const admissionText = typeof admission === 'object' ? admission.jurisdiction : admission;
    return admissionText && 
           !admissionText.toLowerCase().includes('attorney at') &&
           !admissionText.toLowerCase().includes('partner at') &&
           !admissionText.toLowerCase().includes('associate at') &&
           !admissionText.toLowerCase().includes('law firm') &&
           !admissionText.toLowerCase().includes('counsel at') &&
           (admissionText.toLowerCase().includes('bar') ||
            admissionText.toLowerCase().includes('court') ||
            admissionText.toLowerCase().includes('admitted') ||
            admissionText.toLowerCase().includes('licensed') ||
            admissionText.toLowerCase().includes('state'));
  });

  // Filter professional associations to avoid work experience
  const cleanProfessionalAssociations = professional_associations.filter(assoc => {
    const assocText = typeof assoc === 'object' ? assoc.name : assoc;
    return assocText && 
           !assocText.toLowerCase().includes('attorney at') &&
           !assocText.toLowerCase().includes('partner at') &&
           !assocText.toLowerCase().includes('associate at') &&
           !assocText.toLowerCase().includes('counsel at') &&
           (assocText.toLowerCase().includes('association') ||
            assocText.toLowerCase().includes('society') ||
            assocText.toLowerCase().includes('bar') ||
            assocText.toLowerCase().includes('organization') ||
            assocText.toLowerCase().includes('committee'));
  });

  const hasContent = cleanBarAdmissions.length > 0 || 
                    cleanProfessionalAssociations.length > 0 || 
                    publications.length > 0 || 
                    notable_cases.length > 0 || 
                    languages_spoken.length > 0;
  
  if (!hasContent) return null;

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4">Professional Information</h2>
      
      <div className="space-y-6">
        {cleanBarAdmissions.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Scale className="h-4 w-4 text-blue-600" />
              Bar Admissions
            </h3>
            <div className="space-y-1">
              {cleanBarAdmissions.map((admission, index) => (
                <p key={index} className="text-gray-700 text-sm pl-4 border-l-2 border-blue-200">
                  {typeof admission === 'object' ? admission.jurisdiction : admission}
                </p>
              ))}
            </div>
          </div>
        )}

        {cleanProfessionalAssociations.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-green-600" />
              Professional Associations
            </h3>
            <div className="space-y-1">
              {cleanProfessionalAssociations.map((assoc, index) => (
                <p key={index} className="text-gray-700 text-sm pl-4 border-l-2 border-green-200">
                  {typeof assoc === 'object' ? assoc.name : assoc}
                </p>
              ))}
            </div>
          </div>
        )}

        {languages_spoken.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Globe className="h-4 w-4 text-purple-600" />
              Languages
            </h3>
            <div className="flex flex-wrap gap-2">
              {languages_spoken.map((language, index) => (
                <span key={index} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {language}
                </span>
              ))}
            </div>
          </div>
        )}

        {publications.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <FileText className="h-4 w-4 text-indigo-600" />
              Publications
            </h3>
            <div className="space-y-2">
              {publications.slice(0, 5).map((pub, index) => (
                <div key={index} className="pl-4 border-l-2 border-indigo-200">
                  <p className="text-gray-700 text-sm font-medium">
                    {typeof pub === 'object' ? pub.title : pub}
                  </p>
                  {typeof pub === 'object' && pub.publication && (
                    <p className="text-xs text-gray-500">{pub.publication}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {notable_cases.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Award className="h-4 w-4 text-red-600" />
              Notable Cases
            </h3>
            <div className="space-y-2">
              {notable_cases.slice(0, 3).map((case_item, index) => (
                <div key={index} className="pl-4 border-l-2 border-red-200">
                  <p className="text-gray-700 text-sm font-medium">
                    {typeof case_item === 'object' ? case_item.name : case_item}
                  </p>
                  {typeof case_item === 'object' && case_item.description && (
                    <p className="text-xs text-gray-600">{case_item.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default LawyerProfessionalInfoSection;
