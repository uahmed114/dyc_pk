
import React from "react";
import { LawyerProfile } from "./lawyer-card";

interface Props {
  lawyer: LawyerProfile;
}

const LawyerPracticeAreasSection: React.FC<Props> = ({ lawyer }) => (
  <section className="bg-white p-6 rounded-lg shadow-sm">
    <h2 className="text-xl font-bold mb-4">Practice Areas</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {lawyer.practiceAreas.length > 0 ? (
        lawyer.practiceAreas.map((area, index) => (
          <div key={index} className="p-3 border rounded-md">
            {area}
          </div>
        ))
      ) : (
        <p className="text-gray-500">No practice areas specified</p>
      )}
    </div>
  </section>
);

export default LawyerPracticeAreasSection;
