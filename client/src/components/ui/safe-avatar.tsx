
import React, { useState, useCallback, useEffect } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchLawyerPhoto } from '@/services/lawyers/lawyerPhotoService';

interface SafeAvatarProps {
  src?: string;
  alt?: string;
  fallbackText?: string;
  className?: string;
  lawyerId?: string; // This now works with both legacy and V2 IDs
}

// Known placeholder image patterns to filter out
const PLACEHOLDER_PATTERNS = [
  '/lawyers/nophoto',
  '/nophoto',
  'placeholder',
  'default-avatar',
  'generic-lawyer',
  'no-image',
  'avatar.png',
  'default.jpg',
  'blank.gif'
];

const isPlaceholderImage = (url: string): boolean => {
  if (!url) return true;
  
  const lowerUrl = url.toLowerCase();
  const isPlaceholder = PLACEHOLDER_PATTERNS.some(pattern => lowerUrl.includes(pattern));
  
  if (isPlaceholder) {
    console.log('🚫 SafeAvatar: Filtering out placeholder image:', url);
  }
  
  return isPlaceholder;
};

const isImageAccessible = async (url: string): Promise<boolean> => {
  try {
    console.log('🔍 SafeAvatar: Testing image accessibility:', url);
    const response = await fetch(url, { method: 'HEAD', mode: 'no-cors' });
    console.log('✅ SafeAvatar: Image accessible:', url);
    return true;
  } catch (error) {
    console.log('❌ SafeAvatar: Image not accessible:', url, error);
    return false;
  }
};

export const SafeAvatar = ({ 
  src, 
  alt = "", 
  fallbackText, 
  className, 
  lawyerId
}: SafeAvatarProps) => {
  const [imageError, setImageError] = useState(false);
  const [extractedPhotoUrl, setExtractedPhotoUrl] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  console.log('🖼️ SafeAvatar: Rendering for lawyer:', lawyerId, 'with src:', src);

  const handleImageError = useCallback((e: any) => {
    const imageUrl = src || extractedPhotoUrl;
    console.log('❌ SafeAvatar: Image failed to load:', imageUrl, e);
    setImageError(true);
    setImageLoaded(false);
  }, [src, extractedPhotoUrl]);

  const handleImageLoad = useCallback((e: any) => {
    const imageUrl = src || extractedPhotoUrl;
    console.log('✅ SafeAvatar: Image loaded successfully:', imageUrl);
    setImageLoaded(true);
    setImageError(false);
  }, [src, extractedPhotoUrl]);

  // Fetch extracted photo when lawyerId is provided
  useEffect(() => {
    const fetchPhoto = async () => {
      // Only fetch if we have a lawyerId and no src provided
      if (!lawyerId || src) {
        console.log('🔄 SafeAvatar: Skipping photo fetch - lawyerId:', lawyerId, 'src:', src);
        return;
      }

      setPhotoLoading(true);
      console.log('📸 SafeAvatar: Starting photo fetch for lawyer:', lawyerId);
      
      try {
        const photoUrl = await fetchLawyerPhoto(lawyerId);
        console.log('📸 SafeAvatar: Photo fetch result for lawyer', lawyerId, ':', photoUrl);
        
        if (photoUrl && !isPlaceholderImage(photoUrl)) {
          console.log('✅ SafeAvatar: Setting valid photo URL:', photoUrl);
          
          // Test if the image is accessible before setting it
          const accessible = await isImageAccessible(photoUrl);
          if (accessible) {
            setExtractedPhotoUrl(photoUrl);
          } else {
            console.log('❌ SafeAvatar: Image not accessible, not setting:', photoUrl);
            setExtractedPhotoUrl(null);
          }
        } else {
          console.log('🚫 SafeAvatar: Invalid or placeholder photo, not setting:', photoUrl);
          setExtractedPhotoUrl(null);
        }
      } catch (error) {
        console.error('💥 SafeAvatar: Error fetching lawyer photo for', lawyerId, ':', error);
        setExtractedPhotoUrl(null);
      } finally {
        setPhotoLoading(false);
      }
    };

    fetchPhoto();
  }, [lawyerId, src]);

  // Determine which image URL to use
  const imageUrl = src || extractedPhotoUrl;
  
  // Only load image if we have a valid URL and it's not a placeholder
  const shouldLoadImage = imageUrl && !imageError && !isPlaceholderImage(imageUrl);

  console.log('🎯 SafeAvatar: Final render state - imageUrl:', imageUrl, 'shouldLoadImage:', shouldLoadImage, 'imageLoaded:', imageLoaded, 'photoLoading:', photoLoading);

  // Reset states when imageUrl changes
  useEffect(() => {
    if (imageUrl) {
      console.log('🔄 SafeAvatar: Resetting states for new image URL:', imageUrl);
      setImageError(false);
      setImageLoaded(false);
    }
  }, [imageUrl]);

  return (
    <Avatar className={cn(className)}>
      {shouldLoadImage && (
        <AvatarImage 
          src={imageUrl} 
          alt={alt}
          onError={handleImageError}
          onLoad={handleImageLoad}
          loading="lazy"
          className={cn(
            "transition-opacity duration-200",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
        />
      )}
      <AvatarFallback className={cn(
        "bg-brand-100 text-brand-800 transition-opacity duration-200",
        imageLoaded ? "opacity-0" : "opacity-100"
      )}>
        {photoLoading ? (
          <div className="animate-pulse flex items-center justify-center">
            <div className="h-4 w-4 bg-brand-300 rounded-full animate-ping"></div>
          </div>
        ) : fallbackText ? (
          <span className="text-sm font-medium">{fallbackText}</span>
        ) : (
          <UserRound className="h-4 w-4" />
        )}
      </AvatarFallback>
    </Avatar>
  );
};
