
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, Briefcase, Shield, Award } from 'lucide-react';
import { SafeAvatar } from '@/components/ui/safe-avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { EnhancedLawyerProfile } from '@/types/enhanced-lawyer';

interface EnhancedLawyerCardProps {
  lawyer: EnhancedLawyerProfile;
  isSponsored?: boolean;
}

export const EnhancedLawyerCard = ({ lawyer, isSponsored = false }: EnhancedLawyerCardProps) => {
  const cardClasses = isSponsored 
    ? "bg-yellow-50 border-yellow-200 hover:bg-yellow-100" 
    : "bg-white border-gray-200 hover:bg-gray-50";

  // Show bio confidence indicator
  const getBioQualityColor = (confidence?: number) => {
    if (!confidence) return 'gray';
    if (confidence >= 0.8) return 'green';
    if (confidence >= 0.6) return 'yellow';
    return 'orange';
  };

  return (
    <Link to={`/lawyers/${encodeURIComponent(lawyer.id)}`} className="block">
      <Card className={`transition-colors cursor-pointer ${cardClasses}`}>
        <CardContent className="p-4">
          <div className="flex gap-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <SafeAvatar
                src={lawyer.avatarUrl}
                alt={lawyer.name}
                fallbackText={lawyer.name}
                className="w-16 h-16 text-lg"
              />
            </div>
            
            {/* Main Content */}
            <div className="flex-grow min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-grow">
                  <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
                    {lawyer.name}
                  </h3>
                  
                  {/* Firm Info */}
                  {lawyer.firmInfo?.name && (
                    <p className="text-sm text-gray-600 mb-1">
                      {lawyer.firmInfo.name}
                    </p>
                  )}
                  
                  {/* Rating and Reviews */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{lawyer.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      ({lawyer.reviewCount} reviews)
                    </span>
                    
                    {/* Bio Quality Indicator */}
                    {lawyer.bioConfidence && lawyer.bioConfidence > 0 && (
                      <Badge 
                        variant="outline" 
                        className={`text-xs border-${getBioQualityColor(lawyer.bioConfidence)}-300 text-${getBioQualityColor(lawyer.bioConfidence)}-700`}
                      >
                        <Shield className="h-3 w-3 mr-1" />
                        Verified Profile
                      </Badge>
                    )}
                  </div>
                </div>
                
                {/* Sponsored Badge */}
                {isSponsored && (
                  <Badge className="bg-yellow-500 text-yellow-900 text-xs">
                    <Award className="h-3 w-3 mr-1" />
                    Sponsored
                  </Badge>
                )}
              </div>
              
              {/* Practice Areas */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-1 mb-2">
                  {lawyer.practiceAreas.slice(0, 3).map((area, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {area}
                    </Badge>
                  ))}
                  {lawyer.practiceAreas.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{lawyer.practiceAreas.length - 3} more
                    </Badge>
                  )}
                </div>
                
                {/* Specializations */}
                {lawyer.specializations && lawyer.specializations.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {lawyer.specializations.slice(0, 2).map((spec, index) => (
                      <Badge key={index} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Location and Experience */}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span className="line-clamp-1">{lawyer.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{lawyer.experience} years</span>
                </div>
                {lawyer.firmInfo?.size && (
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    <span className="text-xs">{lawyer.firmInfo.size}</span>
                  </div>
                )}
              </div>
              
              {/* Relevance Score for debugging */}
              {lawyer.relevanceScore && lawyer.relevanceScore > 0 && (
                <div className="mt-2 text-xs text-gray-400">
                  Relevance: {(lawyer.relevanceScore * 100).toFixed(0)}%
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};
