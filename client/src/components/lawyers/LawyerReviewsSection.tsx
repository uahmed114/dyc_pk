
import React from "react";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { LawyerProfile } from "./lawyer-card";

interface Props {
  lawyer: LawyerProfile;
}

const LawyerReviewsSection: React.FC<Props> = ({ lawyer }) => (
  <section className="bg-white p-6 rounded-lg shadow-sm">
    <h2 className="text-xl font-bold mb-4">
      Client Reviews ({lawyer.reviewCount})
    </h2>
    {lawyer.reviewCount > 0 ? (
      <div className="space-y-4">
        <div className="p-4 border rounded-md">
          <div className="flex text-yellow-500 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`h-4 w-4 ${i < 5 ? "fill-current" : ""}`} />
            ))}
          </div>
          <p className="text-gray-700 mb-2">
            "This attorney provided excellent service and was very knowledgeable."
          </p>
          <p className="text-sm text-gray-500">- Client Name</p>
        </div>
        {lawyer.reviewCount > 1 && (
          <div className="text-center">
            <Button variant="outline">View All Reviews</Button>
          </div>
        )}
      </div>
    ) : (
      <p className="text-gray-500">No reviews yet</p>
    )}
  </section>
);

export default LawyerReviewsSection;
