
import React from "react";
import { Award, Trophy, Star } from "lucide-react";

interface AwardItem {
  name: string;
  year?: number;
  organization?: string;
}

interface Props {
  awards: AwardItem[];
  honors: AwardItem[];
  certifications: AwardItem[];
}

const LawyerAwardsSection: React.FC<Props> = ({ awards, honors, certifications }) => {
  const hasContent = awards.length > 0 || honors.length > 0 || certifications.length > 0;
  
  if (!hasContent) return null;

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Trophy className="h-5 w-5" />
        Awards & Recognition
      </h2>
      
      <div className="space-y-6">
        {awards.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Award className="h-4 w-4 text-yellow-500" />
              Awards
            </h3>
            <div className="space-y-2">
              {awards.map((award, index) => (
                <div key={index} className="border-l-4 border-yellow-200 pl-3">
                  <p className="font-medium">{award.name}</p>
                  {award.organization && (
                    <p className="text-sm text-gray-600">{award.organization}</p>
                  )}
                  {award.year && (
                    <p className="text-sm text-gray-500">{award.year}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {honors.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-blue-500" />
              Honors
            </h3>
            <div className="space-y-2">
              {honors.map((honor, index) => (
                <div key={index} className="border-l-4 border-blue-200 pl-3">
                  <p className="font-medium">{honor.name}</p>
                  {honor.organization && (
                    <p className="text-sm text-gray-600">{honor.organization}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {certifications.length > 0 && (
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-3">
              <Award className="h-4 w-4 text-green-500" />
              Certifications
            </h3>
            <div className="space-y-2">
              {certifications.map((cert, index) => (
                <div key={index} className="border-l-4 border-green-200 pl-3">
                  <p className="font-medium">{cert.name}</p>
                  {cert.organization && (
                    <p className="text-sm text-gray-600">{cert.organization}</p>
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

export default LawyerAwardsSection;
