-- Simplified migration: Just connect existing data without creating new profiles
-- This creates the relationships needed for lawyer practice area filtering

-- Step 1: Create clean practice area mappings from practice_areas to standardized_practice_areas
WITH clean_mappings AS (
  SELECT 
    pa.id as original_id,
    pa.name as original_name,
    TRIM(UNNEST(string_to_array(pa.clean_practice_areas, ','))) as clean_area
  FROM practice_areas pa 
  WHERE pa.clean_practice_areas IS NOT NULL 
    AND pa.clean_practice_areas != ''
),
standardized_matches AS (
  SELECT DISTINCT
    cm.original_id,
    cm.original_name,
    cm.clean_area,
    spa.id as standardized_id,
    spa.name as standardized_name
  FROM clean_mappings cm
  JOIN standardized_practice_areas spa ON (
    LOWER(TRIM(cm.clean_area)) = LOWER(spa.name) OR
    LOWER(TRIM(cm.clean_area)) LIKE LOWER(spa.name) || '%' OR
    LOWER(spa.name) LIKE LOWER(TRIM(cm.clean_area)) || '%'
  )
  WHERE spa.is_active = true
)
INSERT INTO practice_area_mappings (
  original_practice_area_id,
  standardized_practice_area_id,
  mapping_type,
  confidence_score
)
SELECT DISTINCT
  sm.original_id::uuid,
  sm.standardized_id,
  'clean_mapping'::text,
  0.95
FROM standardized_matches sm
ON CONFLICT (original_practice_area_id, standardized_practice_area_id) DO NOTHING;

-- Step 2: Add some key standardized practice areas for better coverage
INSERT INTO standardized_practice_areas (name, slug, description, is_active, sort_order)
VALUES
  ('Business Law', 'business-law', 'Corporate and business legal matters', true, 10),
  ('Contract Law', 'contract-law', 'Contract drafting and disputes', true, 11),
  ('Real Estate Law', 'real-estate-law', 'Property and real estate transactions', true, 12),
  ('Employment Law', 'employment-law', 'Workplace and employment issues', true, 13),
  ('Intellectual Property', 'intellectual-property', 'Patents, trademarks, and IP protection', true, 14),
  ('Personal Injury', 'personal-injury', 'Accident and injury claims', true, 15),
  ('Criminal Defense', 'criminal-defense', 'Criminal law and defense', true, 16),
  ('Immigration Law', 'immigration-law', 'Immigration and citizenship matters', true, 17),
  ('Tax Law', 'tax-law', 'Tax planning and disputes', true, 18),
  ('Estate Planning', 'estate-planning', 'Wills, trusts and estate planning', true, 19)
ON CONFLICT (slug) DO NOTHING;

-- Step 3: Create a new function that works with the lawyers table directly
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
  practice_areas jsonb,
  rating numeric,
  experience_years integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    l.name,
    l.city,
    l.firm,
    COALESCE(l.snippet, l.professional_statement) as snippet,
    COALESCE(l.phones_1, l.phones_2) as phones,
    l.profile_url,
    COALESCE(
      JSON_AGG(
        DISTINCT JSON_BUILD_OBJECT(
          'id', spa.id,
          'name', spa.name,
          'slug', spa.slug
        )
      ) FILTER (WHERE spa.id IS NOT NULL),
      '[]'::jsonb
    ) as practice_areas,
    4.5::numeric as rating,
    CASE 
      WHEN l.experience ~ '^[0-9]+' 
      THEN (regexp_match(l.experience, '^([0-9]+)'))[1]::integer
      ELSE 5
    END as experience_years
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
  ORDER BY 
    CASE 
      WHEN sort_by = 'experience' THEN experience_years
      ELSE 4.5
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;