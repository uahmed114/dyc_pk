import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { sanitizeHtmlContent } from '@/utils/security-sanitizer';

interface AdUnitProps {
  adType: 'banner' | 'sidebar' | 'in-content' | 'header' | 'footer';
  position: 'top' | 'middle' | 'bottom' | 'left' | 'right';
  page: string;
  className?: string;
}

export const AdUnit: React.FC<AdUnitProps> = ({ adType, position, page, className = '' }) => {
  const [adData, setAdData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const adRef = useRef<HTMLDivElement>(null);
  const [hasBeenViewed, setHasBeenViewed] = useState(false);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        const { data: ads, error } = await supabase
          .from('ads')
          .select('*')
          .eq('is_active', true)
          .eq('ad_type', adType)
          .eq('position', position)
          .or(`pages @> '["${page}"]', pages @> '["all"]'`)
          .order('created_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        if (ads && ads.length > 0) {
          const ad = ads[0];
          
          // Check if ad is within date range
          const now = new Date();
          const startDate = ad.start_date ? new Date(ad.start_date) : null;
          const endDate = ad.end_date ? new Date(ad.end_date) : null;
          
          if ((!startDate || now >= startDate) && (!endDate || now <= endDate)) {
            setAdData(ad);
          }
        }
      } catch (error) {
        console.error('Error fetching ad:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAd();
  }, [adType, position, page]);

  // Track impressions using Intersection Observer
  useEffect(() => {
    if (!adData || hasBeenViewed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasBeenViewed) {
            setHasBeenViewed(true);
            trackImpression();
          }
        });
      },
      { threshold: 0.5 }
    );

    if (adRef.current) {
      observer.observe(adRef.current);
    }

    return () => observer.disconnect();
  }, [adData, hasBeenViewed]);

  const trackImpression = async () => {
    if (!adData) return;
    // Analytics tracking disabled until ad_analytics table is created
    console.log('Ad impression tracked:', adData.id);
  };

  const trackClick = async () => {
    if (!adData) return;
    // Analytics tracking disabled until ad_analytics table is created
    console.log('Ad click tracked:', adData.id);
  };

  if (loading || !adData) {
    return null;
  }

  return (
    <div 
      ref={adRef}
      className={`ad-unit ${className}`}
      onClick={trackClick}
    >
      <div className="text-xs text-muted-foreground mb-1">Advertisement</div>
      <div 
        dangerouslySetInnerHTML={{ __html: sanitizeHtmlContent(adData.ad_code) }}
        className="w-full"
      />
    </div>
  );
};