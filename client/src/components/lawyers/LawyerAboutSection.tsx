
import React from "react";
import { User, MapPin, Briefcase, Calendar } from "lucide-react";
import { LawyerProfile } from "./lawyer-card";

interface Props {
  lawyer: LawyerProfile;
  bio?: string;
}

const LawyerAboutSection: React.FC<Props> = ({ lawyer, bio }) => {
  // Use the enhanced bio if available, otherwise fall back to the original bio
  const displayBio = bio && bio.length > 50 ? bio : null;
  
  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <User className="h-5 w-5" />
        About {lawyer.name}
      </h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>{lawyer.location}</span>
          </div>
          
          {lawyer.experience && (
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>{lawyer.experience} years of experience</span>
            </div>
          )}
          
          {lawyer.businessName && (
            <div className="flex items-center gap-2 text-gray-600">
              <Briefcase className="h-4 w-4" />
              <span>{lawyer.businessName}</span>
            </div>
          )}
        </div>

        {displayBio ? (
          <div className="mt-6">
            <h3 className="font-semibold text-lg mb-3">Biography</h3>
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {displayBio}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-center">
              Biography information is being enhanced. Please check back later for more details.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default LawyerAboutSection;
