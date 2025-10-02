
/**
 * Geocoding service using OpenStreetMap's Nominatim API
 * This is a free service but has usage limits, so use responsibly
 */

// Cache for geocoding results to reduce API calls
const geocodeCache: Record<string, { lat: number, lng: number }> = {};

/**
 * Geocode an address string to coordinates using Nominatim
 * @param address Full address string
 * @returns Promise resolving to coordinates or null if geocoding failed
 */
export const geocodeAddress = async (address: string): Promise<{ lat: number, lng: number } | null> => {
  if (!address?.trim()) return null;
  
  // Check cache first
  const cacheKey = address.trim().toLowerCase();
  if (geocodeCache[cacheKey]) {
    console.log('Using cached geocoding result for:', address);
    return geocodeCache[cacheKey];
  }
  
  try {
    console.log('Geocoding address:', address);
    
    // Add a user-agent as requested by Nominatim's usage policy
    const encodedAddress = encodeURIComponent(address);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`,
      {
        headers: {
          'User-Agent': 'FindLawyerApp/1.0',
          'Accept-Language': 'en-US,en',
        }
      }
    );
    
    if (!response.ok) {
      console.error('Geocoding API error:', response.statusText);
      return null;
    }
    
    const data = await response.json();
    console.log('Geocoding response:', data);
    
    if (data && data.length > 0) {
      const result = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      };
      
      // Cache the result
      geocodeCache[cacheKey] = result;
      
      return result;
    }
    
    console.warn('No geocoding results found for:', address);
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};
