
import React from "react";
import { MessageSquare, Star, ExternalLink } from "lucide-react";

interface ExternalReview {
  rating?: number;
  text: string;
  source?: string;
  reviewer_name?: string;
  date?: string;
}

interface Props {
  externalReviews: ExternalReview[];
}

const LawyerExternalReviewsSection: React.FC<Props> = ({ externalReviews }) => {
  if (!externalReviews.length) return null;

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5" />
        External Reviews ({externalReviews.length})
      </h2>
      
      <div className="space-y-4">
        {externalReviews.slice(0, 5).map((review, index) => (
          <div key={index} className="bg-gray-50 p-4 rounded-lg border-l-4 border-brand-200">
            <div className="flex items-center justify-between mb-2">
              {review.rating && (
                <div className="flex items-center gap-2">
                  <div className="flex text-yellow-500">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`h-4 w-4 ${i < Math.floor(review.rating!) ? 'fill-current' : ''}`} 
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{review.rating}/5</span>
                </div>
              )}
              {review.source && (
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <ExternalLink className="h-3 w-3" />
                  <span>{review.source}</span>
                </div>
              )}
            </div>
            
            <p className="text-gray-700 text-sm mb-2 leading-relaxed">
              {review.text}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500">
              {review.reviewer_name && (
                <span className="font-medium">— {review.reviewer_name}</span>
              )}
              {review.date && <span>{review.date}</span>}
            </div>
          </div>
        ))}
        
        {externalReviews.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No external reviews found yet.</p>
            <p className="text-sm">Reviews are being collected from various legal directories.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default LawyerExternalReviewsSection;
