-- Fix the function search path security issue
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
SET search_path = public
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