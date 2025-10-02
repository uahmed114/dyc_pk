-- Fix the ambiguous column reference in search_all_lawyers function
CREATE OR REPLACE FUNCTION public.search_all_lawyers(
  search_term text DEFAULT NULL::text,
  location_term text DEFAULT NULL::text,
  practice_area_slugs text[] DEFAULT NULL::text[],
  sort_by text DEFAULT 'rating'::text,
  limit_count integer DEFAULT 20,
  offset_count integer DEFAULT 0
)
RETURNS TABLE(
  id text,
  name text,
  city text,
  firm text,
  snippet text,
  phones text,
  profile_url text,
  practice_areas text,
  rating numeric,
  experience_years integer,
  source_table text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  -- First get lawyers from profiles table (authenticated lawyers)
  SELECT 
    p.id::text,
    CONCAT(p.first_name, ' ', p.last_name) as name,
    p.office_city as city,
    p.firm_name as firm,
    p.bio as snippet,
    p.phone as phones,
    CONCAT('/lawyer/', p.id) as profile_url,
    'General Practice' as practice_areas,
    p.rating,
    p.years_experience as experience_years,
    'profiles'::text as source_table
  FROM public.profiles p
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
  
  UNION ALL
  
  -- Then get lawyers from lawyers table (directory data)
  SELECT 
    l.name as id,
    l.name,
    l.city,
    l.firm,
    COALESCE(l.snippet, l.professional_statement) as snippet,
    COALESCE(l.phones_1, l.phones_2) as phones,
    l.profile_url,
    COALESCE(
      NULLIF(CONCAT_WS(', ',
        NULLIF(l.practice_areas_1, ''),
        NULLIF(l.practice_areas_2, ''),
        NULLIF(l.practice_areas_3, '')
      ), ''),
      'General Practice'
    ) as practice_areas,
    4.5::numeric as rating,
    CASE 
      WHEN l.experience ~ '^[0-9]+' 
      THEN (regexp_match(l.experience, '^([0-9]+)'))[1]::integer
      ELSE 5
    END as experience_years,
    'lawyers'::text as source_table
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
  
  ORDER BY 
    CASE 
      WHEN sort_by = 'experience' THEN 10
      ELSE 9
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$function$;