
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeAvatar } from '@/components/ui/safe-avatar';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Phone, MessageSquare, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth';
import { ContactInfoDialog } from './ContactInfoDialog';
import { ContactLawyerDialog } from './ContactLawyerDialog';

export interface LawyerProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  rating: number;
  reviewCount: number;
  practiceAreas: string[];
  location: string;
  experience: number | null;
  featured?: boolean;
  businessName?: string;
  phoneNumber?: string;
  email?: string;
}

interface LawyerCardProps {
  lawyer: LawyerProfile;
  isSponsored?: boolean;
  linkTo?: string;
}

export const LawyerCard = ({ lawyer, isSponsored = false, linkTo }: LawyerCardProps) => {
  const { user } = useAuth();
  const isCurrentLawyer = user?.id === lawyer.id;
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone');
  
  // Create fallback text from name initials
  const fallbackText = lawyer.name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
  
  console.log(`LawyerCard: Rendering card for lawyer ${lawyer.name} (ID: ${lawyer.id})`);
  console.log(`LawyerCard: Avatar URL: ${lawyer.avatarUrl}`);

  const handleCallClick = () => {
    setContactType('phone');
    setContactDialogOpen(true);
  };

  const handleMessageClick = () => {
    setContactType('email');
    setContactDialogOpen(true);
  };
  
  return (
    <>
      <div className={`border rounded-lg overflow-hidden ${lawyer.featured ? 'border-brand-300 bg-brand-50' : 'bg-white'} hover:shadow-lg transition-shadow`}>
        <div className="p-6">
          <div className="flex flex-col sm:flex-row">
            <div className="mb-4 sm:mb-0 sm:mr-6 flex-shrink-0">
              <SafeAvatar 
                src={lawyer.avatarUrl}
                alt={`${lawyer.name} profile photo`}
                fallbackText={fallbackText}
                lawyerId={lawyer.id}
                className="h-20 w-20"
              />
            </div>
            
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
                <div>
                   <Link to={linkTo || `/lawyers/${encodeURIComponent(lawyer.id)}`} className="text-xl font-bold hover:text-brand-700 transition-colors">
                     {lawyer.name}
                   </Link>
                  
                  <div className="flex items-center mt-1">
                    <div className="flex text-yellow-500">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(lawyer.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600 ml-2">
                      {lawyer.rating} ({lawyer.reviewCount} reviews)
                    </span>
                  </div>
                </div>
                
                <div className="mt-2 sm:mt-0 flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-1" />
                  {lawyer.location}
                </div>
              </div>
              
              <div className="mt-3 flex flex-wrap gap-2">
                {lawyer.practiceAreas.length > 0 ? (
                  lawyer.practiceAreas.map((area, index) => (
                    <Badge key={`${area}-${index}`} variant="secondary">
                      {area}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">No practice areas specified</span>
                )}
              </div>
              
              {lawyer.experience !== null && (
                <div className="mt-4 text-sm text-gray-600">
                  {lawyer.experience} years of experience
                </div>
              )}
              
              <div className="mt-4 flex flex-wrap gap-3">
                {isCurrentLawyer ? (
                  <Button size="sm" variant="outline" className="flex items-center gap-1" asChild>
                    <Link to="/lawyer-dashboard">
                      <Settings className="h-4 w-4" />
                      <span>Manage Profile</span>
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button 
                      size="sm" 
                      className="flex items-center gap-1"
                      onClick={handleCallClick}
                    >
                      <Phone className="h-4 w-4" />
                      <span>Call</span>
                    </Button>
                    <ContactLawyerDialog
                      lawyerId={lawyer.id}
                      lawyerName={lawyer.name}
                      lawyerPhone={lawyer.phoneNumber}
                    />
                  </>
                )}
                 <Link 
                   to={linkTo || `/lawyers/${encodeURIComponent(lawyer.id)}`} 
                   className="text-brand-600 hover:text-brand-800 text-sm font-medium ml-auto self-end"
                 >
                   View Profile →
                 </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ContactInfoDialog
        isOpen={contactDialogOpen}
        onClose={() => setContactDialogOpen(false)}
        lawyerName={lawyer.name}
        phoneNumber={lawyer.phoneNumber}
        email={lawyer.email}
        contactType={contactType}
      />
    </>
  );
};
