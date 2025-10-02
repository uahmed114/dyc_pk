
import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

type MapProps = {
  lng: number;
  lat: number;
  markerLabel?: string;
  accessToken: string;
  style?: React.CSSProperties;
};

const Map: React.FC<MapProps> = ({ lng, lat, markerLabel, accessToken, style }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current || !accessToken) return;

    mapboxgl.accessToken = accessToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [lng, lat],
      zoom: 14,
    });

    // Add marker
    new mapboxgl.Marker({ color: '#1a8cff' })
      .setLngLat([lng, lat])
      .setPopup(new mapboxgl.Popup().setText(markerLabel || "Lawyer's office"))
      .addTo(map.current);

    // Controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
    };
  }, [lng, lat, accessToken, markerLabel]);

  return (
    <div
      ref={mapContainer}
      style={{
        width: '100%',
        height: 280,
        borderRadius: '0.5rem',
        boxShadow: '0 2px 8px #0001',
        ...style,
      }}
    />
  );
};

export default Map;
