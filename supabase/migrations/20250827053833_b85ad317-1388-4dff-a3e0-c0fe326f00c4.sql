-- Create practice areas table for lawyer specializations
CREATE TABLE public.practice_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.practice_areas ENABLE ROW LEVEL SECURITY;

-- Create policy for practice areas (everyone can view)
CREATE POLICY "Everyone can view practice areas" 
ON public.practice_areas 
FOR SELECT 
USING (true);

-- Create lawyer practice areas junction table
CREATE TABLE public.lawyer_practice_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL,
  practice_area_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lawyer_id, practice_area_id)
);

-- Enable RLS
ALTER TABLE public.lawyer_practice_areas ENABLE ROW LEVEL SECURITY;

-- Create policies for lawyer practice areas
CREATE POLICY "Everyone can view lawyer practice areas" 
ON public.lawyer_practice_areas 
FOR SELECT 
USING (true);

CREATE POLICY "Lawyers can manage their practice areas" 
ON public.lawyer_practice_areas 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND user_type = 'lawyer'
));

-- Insert common practice areas
INSERT INTO public.practice_areas (name, slug, description) VALUES
('Personal Injury', 'personal-injury', 'Representing clients injured due to negligence or wrongdoing'),
('Criminal Defense', 'criminal-defense', 'Defending individuals charged with criminal offenses'),
('Family Law', 'family-law', 'Handling divorce, custody, adoption, and other family matters'),
('Business Law', 'business-law', 'Corporate legal matters, contracts, and business formation'),
('Real Estate', 'real-estate', 'Property transactions, disputes, and real estate law'),
('Immigration', 'immigration', 'Visa applications, citizenship, and immigration matters'),
('Employment Law', 'employment-law', 'Workplace rights, discrimination, and employment disputes'),
('Estate Planning', 'estate-planning', 'Wills, trusts, and estate administration'),
('Bankruptcy', 'bankruptcy', 'Debt relief and bankruptcy proceedings'),
('Intellectual Property', 'intellectual-property', 'Patents, trademarks, and copyright protection');

-- Update profiles table to add more lawyer-specific fields
ALTER TABLE public.profiles 
ADD COLUMN rating DECIMAL(3,2) DEFAULT 4.5,
ADD COLUMN review_count INTEGER DEFAULT 0,
ADD COLUMN consultation_fee DECIMAL(10,2),
ADD COLUMN hourly_rate DECIMAL(10,2),
ADD COLUMN accepts_new_clients BOOLEAN DEFAULT true,
ADD COLUMN firm_name TEXT,
ADD COLUMN website_url TEXT,
ADD COLUMN linkedin_url TEXT;

-- Create function to get lawyer with practice areas
CREATE OR REPLACE FUNCTION get_lawyers_with_practice_areas(
  search_term TEXT DEFAULT NULL,
  location_term TEXT DEFAULT NULL,
  practice_area_ids TEXT[] DEFAULT NULL,
  min_experience INTEGER DEFAULT 0,
  max_experience INTEGER DEFAULT 50,
  gender_filter TEXT DEFAULT NULL,
  sort_by TEXT DEFAULT 'rating',
  limit_count INTEGER DEFAULT 20,
  offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  first_name TEXT,
  last_name TEXT,
  bio TEXT,
  phone TEXT,
  office_address TEXT,
  office_city TEXT,
  office_state TEXT,
  office_zip TEXT,
  years_experience INTEGER,
  rating DECIMAL,
  review_count INTEGER,
  consultation_fee DECIMAL,
  hourly_rate DECIMAL,
  firm_name TEXT,
  profile_image_url TEXT,
  practice_areas JSONB
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.first_name,
    p.last_name,
    p.bio,
    p.phone,
    p.office_address,
    p.office_city,
    p.office_state,
    p.office_zip,
    p.years_experience,
    p.rating,
    p.review_count,
    p.consultation_fee,
    p.hourly_rate,
    p.firm_name,
    p.profile_image_url,
    COALESCE(
      JSON_AGG(
        JSON_BUILD_OBJECT(
          'id', pa.id,
          'name', pa.name,
          'slug', pa.slug
        )
      ) FILTER (WHERE pa.id IS NOT NULL),
      '[]'::jsonb
    ) as practice_areas
  FROM public.profiles p
  LEFT JOIN public.lawyer_practice_areas lpa ON p.id = lpa.lawyer_id
  LEFT JOIN public.practice_areas pa ON lpa.practice_area_id = pa.id
  WHERE 
    p.user_type = 'lawyer' 
    AND p.is_verified = true
    AND p.accepts_new_clients = true
    AND (search_term IS NULL OR 
         p.first_name ILIKE '%' || search_term || '%' OR 
         p.last_name ILIKE '%' || search_term || '%' OR
         p.bio ILIKE '%' || search_term || '%' OR
         p.firm_name ILIKE '%' || search_term || '%')
    AND (location_term IS NULL OR 
         p.office_city ILIKE '%' || location_term || '%' OR
         p.office_state ILIKE '%' || location_term || '%')
    AND (practice_area_ids IS NULL OR 
         pa.id::text = ANY(practice_area_ids))
    AND (p.years_experience >= min_experience AND p.years_experience <= max_experience)
  GROUP BY p.id, p.first_name, p.last_name, p.bio, p.phone, p.office_address, 
           p.office_city, p.office_state, p.office_zip, p.years_experience, 
           p.rating, p.review_count, p.consultation_fee, p.hourly_rate, 
           p.firm_name, p.profile_image_url
  ORDER BY 
    CASE 
      WHEN sort_by = 'rating' THEN p.rating 
      WHEN sort_by = 'experience' THEN p.years_experience::decimal
      WHEN sort_by = 'reviews' THEN p.review_count::decimal
      ELSE p.rating 
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;