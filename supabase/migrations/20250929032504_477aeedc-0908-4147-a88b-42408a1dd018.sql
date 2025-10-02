-- Update the function to return more results when no practice area filter is applied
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
  WITH lawyer_base AS (
    SELECT DISTINCT
      l.name,
      l.city,
      l.firm,
      COALESCE(l.snippet, l.professional_statement) as snippet,
      COALESCE(l.phones_1, l.phones_2) as phones,
      l.profile_url,
      l.experience
    FROM lawyers l
    WHERE 
      l.name IS NOT NULL 
      AND TRIM(l.name) != ''
      AND (search_term IS NULL OR 
           l.name ILIKE '%' || search_term || '%' OR
           l.snippet ILIKE '%' || search_term || '%' OR
           l.firm ILIKE '%' || search_term || '%')
      AND (location_term IS NULL OR 
           l.city ILIKE '%' || location_term || '%')
  ),
  lawyer_with_areas AS (
    SELECT 
      lb.*,
      STRING_AGG(DISTINCT spa.name, ', ') as practice_area_names,
      -- Include lawyers even if they don't have mapped practice areas
      CASE 
        WHEN practice_area_slugs IS NULL THEN 1
        WHEN STRING_AGG(DISTINCT spa.slug, ',') IS NULL THEN 0
        ELSE (
          SELECT COUNT(*)::INTEGER 
          FROM unnest(practice_area_slugs) AS filter_slug
          WHERE STRING_AGG(DISTINCT spa.slug, ',') LIKE '%' || filter_slug || '%'
        )
      END as matches_filter
    FROM lawyer_base lb
    LEFT JOIN practice_areas pa ON (
      pa.name = (SELECT l.practice_areas_1 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_2 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_3 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_4 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_5 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_6 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_7 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_8 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_9 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_10 FROM lawyers l WHERE l.name = lb.name LIMIT 1) OR
      pa.name = (SELECT l.practice_areas_11 FROM lawyers l WHERE l.name = lb.name LIMIT 1)
    )
    LEFT JOIN practice_area_mappings pam ON pam.original_practice_area_id = pa.id::uuid
    LEFT JOIN standardized_practice_areas spa ON pam.standardized_practice_area_id = spa.id AND spa.is_active = true
    GROUP BY lb.name, lb.city, lb.firm, lb.snippet, lb.phones, lb.profile_url, lb.experience
    HAVING (practice_area_slugs IS NULL OR matches_filter > 0)
  )
  SELECT 
    lwa.name,
    lwa.city,
    lwa.firm,
    lwa.snippet,
    lwa.phones,
    lwa.profile_url,
    COALESCE(lwa.practice_area_names, 'General Practice') as practice_areas,
    4.5::numeric as rating,
    CASE 
      WHEN lwa.experience ~ '^[0-9]+' 
      THEN (regexp_match(lwa.experience, '^([0-9]+)'))[1]::integer
      ELSE 5
    END as experience_years
  FROM lawyer_with_areas lwa
  ORDER BY 
    CASE 
      WHEN sort_by = 'experience' THEN experience_years
      ELSE 4.5
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;