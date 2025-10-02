
import React from "react";
import { Briefcase, Building, Calendar } from "lucide-react";

interface WorkExperience {
  company_name: string;
  position_title?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
  location?: string;
  is_current?: boolean;
}

interface Props {
  workHistory: any[];
  detailedWorkHistory?: WorkExperience[];
}

const LawyerWorkExperienceSection: React.FC<Props> = ({ workHistory, detailedWorkHistory }) => {
  // Filter work history to exclude bar admission related content
  const cleanWorkHistory = workHistory.filter(work => {
    const workText = typeof work === 'string' ? work : work?.title || work?.name || '';
    return workText && 
           !workText.toLowerCase().includes('bar') &&
           !workText.toLowerCase().includes('admitted') &&
           !workText.toLowerCase().includes('licensed') &&
           !workText.toLowerCase().includes('court') &&
           (workText.toLowerCase().includes('attorney') ||
            workText.toLowerCase().includes('lawyer') ||
            workText.toLowerCase().includes('partner') ||
            workText.toLowerCase().includes('associate') ||
            workText.toLowerCase().includes('counsel') ||
            workText.toLowerCase().includes('law') ||
            workText.toLowerCase().includes('firm') ||
            workText.toLowerCase().includes('legal'));
  });

  // Only show if we have actual work experience data
  if (!cleanWorkHistory.length && !detailedWorkHistory?.length) return null;

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Briefcase className="h-5 w-5" />
        Professional Experience
      </h2>
      
      <div className="space-y-6">
        {detailedWorkHistory && detailedWorkHistory.length > 0 ? (
          detailedWorkHistory.map((work, index) => (
            <div key={index} className="border-l-4 border-brand-200 pl-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{work.position_title || 'Attorney'}</h3>
                  <div className="flex items-center gap-1 text-gray-700">
                    <Building className="h-4 w-4" />
                    <span>{work.company_name}</span>
                  </div>
                  {work.location && (
                    <p className="text-gray-600 text-sm">{work.location}</p>
                  )}
                </div>
                {(work.start_date || work.end_date) && (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {work.start_date} - {work.is_current ? 'Present' : work.end_date || 'Present'}
                    </span>
                  </div>
                )}
              </div>
              {work.description && (
                <p className="text-gray-700 mt-2">{work.description}</p>
              )}
            </div>
          ))
        ) : cleanWorkHistory.length > 0 ? (
          <div className="space-y-3">
            {cleanWorkHistory.map((work, index) => (
              <div key={index} className="border-l-4 border-brand-200 pl-4">
                <p className="text-gray-700 font-medium">{work}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default LawyerWorkExperienceSection;
