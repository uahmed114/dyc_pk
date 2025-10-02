
import React, { useState } from "react";
import { MapPin } from "lucide-react";
import LeafletMap from "@/components/LeafletMap";

interface LawyerMapSectionProps {
  coords?: { lat: number; lng: number };
  fullAddress?: string;
  fallbackAddress?: string;
  locationLabel?: string;
  cityName?: string;
}

const LawyerMapSection: React.FC<LawyerMapSectionProps> = ({
  coords,
  fullAddress,
  fallbackAddress,
  locationLabel,
  cityName,
}) => {
  // To make user aware if both address geocoding fails
  const [geocodeError, setGeocodeError] = useState<string | null>(null);

  return (
    <section className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-bold mb-4">Location</h2>
      {cityName ? (
        <div>
          <div className="mb-3 p-3 bg-gray-50 rounded-lg border">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">City:</span>
              <span className="text-sm text-gray-900">{cityName}</span>
            </div>
          </div>
          <LeafletMap
            address={cityName}
            markerLabel={`${locationLabel || 'Lawyer'} - ${cityName}`}
            zoom={10}
            debug={false}
            onGeocodeErrorFallback={() =>
              setGeocodeError("Unable to locate this city on the map.")
            }
          />
        </div>
      ) : coords ? (
        <LeafletMap
          lat={coords.lat}
          lng={coords.lng}
          markerLabel={locationLabel}
          zoom={12}
          debug={false}
        />
      ) : fullAddress ? (
        <LeafletMap
          address={fullAddress}
          fallbackAddress={fallbackAddress}
          markerLabel={locationLabel}
          zoom={12}
          debug={false}
          onGeocodeErrorFallback={() =>
            setGeocodeError("Unable to pin this address. Showing general area instead.")
          }
        />
      ) : (
        <div className="aspect-video bg-gray-200 rounded-md flex items-center justify-center">
          <div className="text-center p-4">
            <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">
              No location information available for this lawyer.
            </p>
          </div>
        </div>
      )}
      {geocodeError && (
        <div className="mt-2 text-sm text-red-500">
          {geocodeError}
        </div>
      )}
    </section>
  );
};

export default LawyerMapSection;
