
import React from "react";
import { GraduationCap, Award } from "lucide-react";

interface EducationItem {
  institution_name: string;
  degree_type?: string;
  degree_field?: string;
  graduation_year?: number;
  honors?: string;
  gpa?: string;
  activities?: string[];
}

interface Props {
  education: string[];
  detailedEducation?: EducationItem[];
}

const LawyerEducationSection: React.FC<Props> = ({ education, detailedEducation }) => {
  if (!education.length && !detailedEducation?.length) return null;

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <GraduationCap className="h-5 w-5" />
        Education
      </h2>
      
      <div className="space-y-4">
        {detailedEducation && detailedEducation.length > 0 ? (
          detailedEducation.map((edu, index) => (
            <div key={index} className="border-l-4 border-brand-200 pl-4">
              <h3 className="font-semibold text-lg">{edu.institution_name}</h3>
              {edu.degree_type && (
                <p className="text-gray-700">
                  {edu.degree_type}
                  {edu.degree_field && ` in ${edu.degree_field}`}
                </p>
              )}
              {edu.graduation_year && (
                <p className="text-gray-600">Graduated: {edu.graduation_year}</p>
              )}
              {edu.honors && (
                <div className="flex items-center gap-1 mt-1">
                  <Award className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm text-gray-600">{edu.honors}</span>
                </div>
              )}
              {edu.gpa && (
                <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>
              )}
              {edu.activities && edu.activities.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-medium">Activities:</p>
                  <ul className="text-sm text-gray-600 list-disc list-inside">
                    {edu.activities.map((activity, i) => (
                      <li key={i}>{activity}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="space-y-2">
            {education.map((edu, index) => (
              <p key={index} className="text-gray-700">{edu}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LawyerEducationSection;
