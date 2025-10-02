import React, { useRef, useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { geocodeAddress } from "@/services/geocoding/geocodingService";

// Fix default marker icon path (Leaflet quirk)
delete (L.Icon.Default as any).prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png"
});

const SetViewOnInit = ({ coords, zoom }: { coords: [number, number]; zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, zoom);
  }, [coords, map, zoom]);
  return null;
};

type LeafletMapProps = {
  lng?: number;
  lat?: number;
  address?: string;
  fallbackAddress?: string;
  markerLabel?: string;
  style?: React.CSSProperties;
  zoom?: number;
  debug?: boolean;
  onGeocodeErrorFallback?: () => void;
};

const LeafletMap: React.FC<LeafletMapProps> = ({
  lng,
  lat,
  address,
  fallbackAddress,
  markerLabel,
  style = {},
  zoom = 14,
  debug = false,
  onGeocodeErrorFallback,
}) => {
  const [position, setPosition] = useState<[number, number] | null>(
    lng && lat ? [lat, lng] : null
  );
  const [loading, setLoading] = useState(!position && !!address);
  const [error, setError] = useState<string | null>(null);

  // Log props for debugging if debug flag is set
  useEffect(() => {
    if (debug) {
      console.log("LeafletMap props:", { lng, lat, address, fallbackAddress, markerLabel });
    }
  }, [debug, lng, lat, address, fallbackAddress, markerLabel]);

  // Geocode address (with retry for fallback address)
  useEffect(() => {
    async function geocode() {
      if (!address || (lng && lat)) return;

      setLoading(true);
      setError(null);

      let coords = null;
      let geocodeError = null;

      try {
        coords = await geocodeAddress(address);
        if (!coords && fallbackAddress) {
          if (debug) console.warn("Could not geocode full address, retrying with fallback address…");
          coords = await geocodeAddress(fallbackAddress);
        }
        if (coords) {
          setPosition([coords.lat, coords.lng]);
        } else {
          geocodeError = "Could not geocode address";
          if (onGeocodeErrorFallback && fallbackAddress) {
            onGeocodeErrorFallback();
          }
        }
      } catch (err) {
        if (debug) console.error("Geocoding error:", err);
        geocodeError = "Error while geocoding address";
      } finally {
        setLoading(false);
        if (geocodeError) setError(geocodeError);
      }
    }

    geocode();
  }, [address, fallbackAddress, lat, lng, debug, onGeocodeErrorFallback]);

  if (loading) {
    return (
      <div 
        style={{
          width: "100%",
          height: 280,
          borderRadius: "0.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f0f0f0",
          ...style,
        }}
      >
        Loading map...
      </div>
    );
  }

  if (error || !position) {
    return (
      <div 
        style={{
          width: "100%",
          height: 280,
          borderRadius: "0.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f0f0f0",
          color: "#666",
          ...style,
        }}
      >
        {error || "No location data available"}
      </div>
    );
  }

  return (
    <MapContainer
      style={{
        width: "100%",
        height: 280,
        borderRadius: "0.5rem",
        boxShadow: "0 2px 8px #0001",
        ...style,
      }}
    >
      <SetViewOnInit coords={position} zoom={zoom} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position}>
        <Popup>{markerLabel || "Lawyer's office"}</Popup>
      </Marker>
    </MapContainer>
  );
};

export default LeafletMap;
