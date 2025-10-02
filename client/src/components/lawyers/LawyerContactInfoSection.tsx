
import React from "react";
import { MapPin, Phone, Mail, Globe, Building } from "lucide-react";

interface Props {
  address: string;
  fallback?: string;
  phone?: string;
  email?: string;
  website?: string;
  businessName?: string;
  phoneNumbers?: string[];
}

const LawyerContactInfoSection: React.FC<Props> = ({ 
  address, 
  fallback, 
  phone, 
  email, 
  website,
  businessName,
  phoneNumbers 
}) => (
  <section className="bg-white p-6 rounded-lg shadow-sm">
    <h2 className="text-lg font-bold mb-4">Contact Information</h2>
    <div className="space-y-3">
      {businessName && (
        <div className="flex items-start">
          <Building className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
          <div>
            <p className="font-medium">Business</p>
            <p className="text-gray-600">{businessName}</p>
          </div>
        </div>
      )}
      
      <div className="flex items-start">
        <MapPin className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
        <div>
          <p className="font-medium">Office Location</p>
          <p className="text-gray-600">{address || fallback}</p>
        </div>
      </div>
      
      {(phone || (phoneNumbers && phoneNumbers.length > 0)) && (
        <div className="flex items-start">
          <Phone className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
          <div>
            <p className="font-medium">Phone</p>
            <div className="space-y-1">
              {phone && (
                <a 
                  href={`tel:${phone}`} 
                  className="text-gray-600 hover:text-brand-600 transition-colors block"
                >
                  {phone}
                </a>
              )}
              {phoneNumbers && phoneNumbers.slice(phone ? 1 : 0).map((phoneNum, index) => (
                <a 
                  key={index}
                  href={`tel:${phoneNum}`} 
                  className="text-gray-600 hover:text-brand-600 transition-colors block"
                >
                  {phoneNum}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {email && (
        <div className="flex items-start">
          <Mail className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
          <div>
            <p className="font-medium">Email</p>
            <a 
              href={`mailto:${email}`} 
              className="text-gray-600 hover:text-brand-600 transition-colors"
            >
              {email}
            </a>
          </div>
        </div>
      )}
      
      {website && (
        <div className="flex items-start">
          <Globe className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
          <div>
            <p className="font-medium">Website</p>
            <a 
              href={website.startsWith('http') ? website : `https://${website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-brand-600 transition-colors"
            >
              {website}
            </a>
          </div>
        </div>
      )}
    </div>
  </section>
);

export default LawyerContactInfoSection;
