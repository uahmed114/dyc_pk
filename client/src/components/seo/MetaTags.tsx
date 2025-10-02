import React from 'react';
import { Helmet } from 'react-helmet-async';

interface MetaTagsProps {
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  noIndex?: boolean;
  structuredData?: object;
}

export const MetaTags: React.FC<MetaTagsProps> = ({
  title,
  description,
  keywords,
  canonical,
  ogImage = '/og-default.png',
  ogType = 'website',
  noIndex = false,
  structuredData
}) => {
  const baseUrl = 'https://dropyourcase.com';
  const fullCanonical = canonical?.startsWith('http') ? canonical : `${baseUrl}${canonical || ''}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      
      {/* Robots */}
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      <meta name="googlebot" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      
      {/* Canonical */}
      {canonical && <link rel="canonical" href={fullCanonical} />}
      
      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:image" content={ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`} />
      <meta property="og:site_name" content="Drop Your Case.pk" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@dropyourcase" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`} />
      
      {/* Additional meta tags */}
      <meta name="author" content="Drop Your Case.pk" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      
      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

// Common structured data schemas
export const createLawyerSchema = (lawyer: any, rawData: any) => ({
  "@context": "https://schema.org",
  "@type": "Attorney",
  "name": lawyer.name,
  "description": rawData?.bio || `${lawyer.name} is an experienced attorney specializing in ${lawyer.practiceAreas?.join(', ') || 'legal services'}.`,
  "url": `https://dropyourcase.com/lawyers/${lawyer.id}`,
  "telephone": rawData?.phone_number,
  "email": rawData?.email,
  "address": rawData?.location_display ? {
    "@type": "PostalAddress",
    "addressLocality": rawData?.city,
    "addressRegion": rawData?.state_code,
    "postalCode": rawData?.zip_code,
    "streetAddress": rawData?.location_display
  } : undefined,
  "areaServed": {
    "@type": "City",
    "name": rawData?.city || "Your Area"
  },
  "knowsAbout": lawyer.practiceAreas,
  "hasOccupation": {
    "@type": "Occupation",
    "name": "Attorney",
    "occupationalCategory": "Legal"
  }
});

export const createPracticeAreaSchema = (practiceArea: any) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "name": practiceArea.name,
  "description": practiceArea.description || `Legal services for ${practiceArea.name}`,
  "provider": {
    "@type": "Organization",
    "name": "Drop Your Case.pk",
    "url": "https://dropyourcase.com"
  },
  "areaServed": "United States",
  "serviceType": "Legal Services"
});

export const createWebsiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Drop Your Case.pk - Legal Directory",
  "description": "Find qualified lawyers and attorneys in your area. Free lawyer directory with verified profiles, practice areas, and reviews.",
  "url": "https://dropyourcase.com",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://dropyourcase.com/search?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
});

export const createBreadcrumbSchema = (items: Array<{name: string, url: string}>) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": `https://dropyourcase.com${item.url}`
  }))
});