-- Fix the function by using proper JSON aggregation and type casting
DROP FUNCTION IF EXISTS public.search_lawyers_with_practice_areas(text, text, text[], text, integer, integer);

CREATE OR REPLACE FUNCTION public.search_lawyers_with_practice_areas(
  search_term text DEFAULT NULL,
  location_term text DEFAULT NULL,
  practice_area_slugs text[] DEFAULT NULL,
  sort_by text DEFAULT 'rating',
  limit_count integer DEFAULT 20,
  offset_count integer DEFAULT 0
)
RETURNS TABLE(
  name text,
  city text,
  firm text,
  snippet text,
  phones text,
  profile_url text,
  practice_areas text,
  rating numeric,
  experience_years integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH lawyer_practice_data AS (
    SELECT DISTINCT
      l.name,
      l.city,
      l.firm,
      COALESCE(l.snippet, l.professional_statement) as snippet,
      COALESCE(l.phones_1, l.phones_2) as phones,
      l.profile_url,
      l.experience,
      STRING_AGG(DISTINCT spa.name, ', ') as practice_area_names
    FROM lawyers l
    LEFT JOIN practice_areas pa ON (
      pa.name = l.practice_areas_1 OR
      pa.name = l.practice_areas_2 OR
      pa.name = l.practice_areas_3 OR
      pa.name = l.practice_areas_4 OR
      pa.name = l.practice_areas_5 OR
      pa.name = l.practice_areas_6 OR
      pa.name = l.practice_areas_7 OR
      pa.name = l.practice_areas_8 OR
      pa.name = l.practice_areas_9 OR
      pa.name = l.practice_areas_10 OR
      pa.name = l.practice_areas_11
    )
    LEFT JOIN practice_area_mappings pam ON pam.original_practice_area_id = pa.id::uuid
    LEFT JOIN standardized_practice_areas spa ON pam.standardized_practice_area_id = spa.id AND spa.is_active = true
    WHERE 
      l.name IS NOT NULL 
      AND TRIM(l.name) != ''
      AND (search_term IS NULL OR 
           l.name ILIKE '%' || search_term || '%' OR
           l.snippet ILIKE '%' || search_term || '%' OR
           l.firm ILIKE '%' || search_term || '%')
      AND (location_term IS NULL OR 
           l.city ILIKE '%' || location_term || '%')
      AND (practice_area_slugs IS NULL OR 
           spa.slug = ANY(practice_area_slugs))
    GROUP BY l.name, l.city, l.firm, l.snippet, l.professional_statement, l.phones_1, l.phones_2, l.profile_url, l.experience
  )
  SELECT 
    lpd.name,
    lpd.city,
    lpd.firm,
    lpd.snippet,
    lpd.phones,
    lpd.profile_url,
    COALESCE(lpd.practice_area_names, 'General Practice') as practice_areas,
    4.5::numeric as rating,
    CASE 
      WHEN lpd.experience ~ '^[0-9]+' 
      THEN (regexp_match(lpd.experience, '^([0-9]+)'))[1]::integer
      ELSE 5
    END as experience_years
  FROM lawyer_practice_data lpd
  ORDER BY 
    CASE 
      WHEN sort_by = 'experience' THEN experience_years
      ELSE 4.5
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;