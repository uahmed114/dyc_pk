
import React from "react";
import { SafeAvatar } from "@/components/ui/safe-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, MessageSquare, Star, Calendar, Building } from "lucide-react";
import { LawyerProfile } from "./lawyer-card";

interface LawyerProfileHeaderProps {
  lawyer: LawyerProfile;
}

const LawyerProfileHeader: React.FC<LawyerProfileHeaderProps> = ({ lawyer }) => {
  // Create fallback text from name initials
  const fallbackText = lawyer.name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <SafeAvatar 
        src={lawyer.avatarUrl}
        alt={lawyer.name}
        fallbackText={fallbackText}
        lawyerId={lawyer.id}
        className="h-32 w-32 border-4 border-white"
      />
      <div>
        <h1 className="text-3xl font-bold mb-2">{lawyer.name}</h1>
        {lawyer.businessName && (
          <div className="flex items-center mb-2">
            <Building className="h-4 w-4 mr-1" />
            <span className="text-lg text-brand-100">{lawyer.businessName}</span>
          </div>
        )}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{lawyer.location}</span>
          </div>
          <div className="flex items-center">
            <div className="flex text-yellow-300">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.floor(lawyer.rating) ? "fill-current" : ""}`} />
              ))}
            </div>
            <span className="ml-1">
              {lawyer.rating} ({lawyer.reviewCount} reviews)
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {lawyer.practiceAreas.map((area, index) => (
            <Badge key={index} variant="outline" className="bg-brand-600 text-white border-brand-500">
              {area}
            </Badge>
          ))}
        </div>
        {lawyer.experience !== null && (
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            <span>{lawyer.experience} years of experience</span>
          </div>
        )}
      </div>
      <div className="md:ml-auto flex flex-col sm:flex-row gap-3">
        <Button className="flex items-center gap-2">
          <Phone className="h-4 w-4" />
          <span>Call Now</span>
        </Button>
        <Button variant="outline" className="bg-brand-600 border-brand-500 text-white hover:bg-brand-700 flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          <span>Message</span>
        </Button>
      </div>
    </>
  );
};

export default LawyerProfileHeader;
