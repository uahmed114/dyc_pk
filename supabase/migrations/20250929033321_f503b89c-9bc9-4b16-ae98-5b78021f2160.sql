-- Improve the function to better extract practice areas from the lawyers table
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
  -- If practice area filtering is requested
  IF practice_area_slugs IS NOT NULL AND array_length(practice_area_slugs, 1) > 0 THEN
    RETURN QUERY
    SELECT 
      l.name,
      l.city,
      l.firm,
      COALESCE(l.snippet, l.professional_statement) as snippet,
      COALESCE(l.phones_1, l.phones_2) as phones,
      l.profile_url,
      STRING_AGG(DISTINCT spa.name, ', ') as practice_areas,
      4.5::numeric as rating,
      CASE 
        WHEN l.experience ~ '^[0-9]+' 
        THEN (regexp_match(l.experience, '^([0-9]+)'))[1]::integer
        ELSE 5
      END as experience_years
    FROM lawyers l
    INNER JOIN practice_areas pa ON (
      pa.name = l.practice_areas_1 OR pa.name = l.practice_areas_2 OR 
      pa.name = l.practice_areas_3 OR pa.name = l.practice_areas_4 OR
      pa.name = l.practice_areas_5 OR pa.name = l.practice_areas_6 OR
      pa.name = l.practice_areas_7 OR pa.name = l.practice_areas_8 OR
      pa.name = l.practice_areas_9 OR pa.name = l.practice_areas_10 OR
      pa.name = l.practice_areas_11
    )
    INNER JOIN practice_area_mappings pam ON pam.original_practice_area_id = pa.id::uuid
    INNER JOIN standardized_practice_areas spa ON pam.standardized_practice_area_id = spa.id 
      AND spa.is_active = true
      AND spa.slug = ANY(practice_area_slugs)
    WHERE 
      l.name IS NOT NULL 
      AND TRIM(l.name) != ''
      AND (search_term IS NULL OR 
           l.name ILIKE '%' || search_term || '%' OR
           l.snippet ILIKE '%' || search_term || '%' OR
           l.firm ILIKE '%' || search_term || '%')
      AND (location_term IS NULL OR 
           l.city ILIKE '%' || location_term || '%')
    GROUP BY l.name, l.city, l.firm, l.snippet, l.professional_statement, l.phones_1, l.phones_2, l.profile_url, l.experience
    ORDER BY 
      CASE 
        WHEN sort_by = 'experience' THEN experience_years
        ELSE 4.5
      END DESC
    LIMIT limit_count
    OFFSET offset_count;
  ELSE
    -- No practice area filtering - return all lawyers with their practice areas
    -- Try to get mapped practice areas first, fall back to direct column values
    RETURN QUERY
    SELECT 
      l.name,
      l.city,
      l.firm,
      COALESCE(l.snippet, l.professional_statement) as snippet,
      COALESCE(l.phones_1, l.phones_2) as phones,
      l.profile_url,
      -- First try mapped practice areas, then fall back to direct practice area columns
      COALESCE(
        NULLIF(STRING_AGG(DISTINCT spa.name, ', '), ''),
        -- If no mapped areas, use direct practice area columns
        NULLIF(CONCAT_WS(', ',
          NULLIF(l.practice_areas_1, ''),
          NULLIF(l.practice_areas_2, ''),
          NULLIF(l.practice_areas_3, ''),
          NULLIF(l.practice_areas_4, ''),
          NULLIF(l.practice_areas_5, '')
        ), ''),
        'General Practice'
      ) as practice_areas,
      4.5::numeric as rating,
      CASE 
        WHEN l.experience ~ '^[0-9]+' 
        THEN (regexp_match(l.experience, '^([0-9]+)'))[1]::integer
        ELSE 5
      END as experience_years
    FROM lawyers l
    LEFT JOIN practice_areas pa ON (
      pa.name = l.practice_areas_1 OR pa.name = l.practice_areas_2 OR 
      pa.name = l.practice_areas_3 OR pa.name = l.practice_areas_4 OR
      pa.name = l.practice_areas_5 OR pa.name = l.practice_areas_6 OR
      pa.name = l.practice_areas_7 OR pa.name = l.practice_areas_8 OR
      pa.name = l.practice_areas_9 OR pa.name = l.practice_areas_10 OR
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
    GROUP BY l.name, l.city, l.firm, l.snippet, l.professional_statement, l.phones_1, l.phones_2, l.profile_url, l.experience,
             l.practice_areas_1, l.practice_areas_2, l.practice_areas_3, l.practice_areas_4, l.practice_areas_5
    ORDER BY 
      CASE 
        WHEN sort_by = 'experience' THEN experience_years
        ELSE 4.5
      END DESC
    LIMIT limit_count
    OFFSET offset_count;
  END IF;
END;
$$;