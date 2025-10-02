-- Step 1: Clear existing mappings 
DELETE FROM practice_area_mappings;
DELETE FROM lawyer_practice_areas;

-- Step 2: Clear and rebuild standardized_practice_areas with the 15 clean categories
DELETE FROM standardized_practice_areas;

-- Insert the 15 standardized practice areas
INSERT INTO standardized_practice_areas (name, slug, description, sort_order, is_active) VALUES
('Aviation Law', 'aviation-law', 'Legal matters related to aviation and aerospace industry', 1, true),
('Business Law', 'business-law', 'Corporate law, contracts, business formation and commercial legal matters', 2, true),
('Civil Law', 'civil-law', 'Civil disputes, personal rights, and non-criminal legal matters', 3, true),
('Criminal Law', 'criminal-law', 'Criminal defense, prosecution, and criminal justice matters', 4, true),
('Cyber Law', 'cyber-law', 'Technology law, data protection, and cybersecurity legal issues', 5, true),
('Education Law', 'education-law', 'Educational institutions, student rights, and academic legal matters', 6, true),
('Environmental Law', 'environmental-law', 'Environmental protection, compliance, and sustainability law', 7, true),
('Family Law', 'family-law', 'Divorce, child custody, adoption, and domestic relations', 8, true),
('Financial Law', 'financial-law', 'Banking, finance, securities, and monetary legal matters', 9, true),
('General Practitioner', 'general-practitioner', 'General legal practice covering multiple areas of law', 10, true),
('Healthcare Law', 'healthcare-law', 'Medical law, healthcare compliance, and patient rights', 11, true),
('Immigration Law', 'immigration-law', 'Visa, citizenship, deportation, and immigration matters', 12, true),
('Property Law', 'property-law', 'Real estate, property rights, and land use legal matters', 13, true),
('Tax Law', 'tax-law', 'Tax planning, compliance, disputes, and revenue matters', 14, true),
('Workers Comp', 'workers-comp', 'Workers compensation, workplace injury, and employment benefits', 15, true);

-- Step 3: Create practice area mappings - cast text id to uuid
WITH practice_area_splits AS (
  SELECT 
    pa.id::uuid as original_practice_area_id,
    TRIM(unnest(string_to_array(pa.clean_practice_areas, ','))) as clean_area_name
  FROM practice_areas pa
  WHERE pa.clean_practice_areas IS NOT NULL AND pa.id IS NOT NULL
),
area_mappings AS (
  SELECT 
    pas.original_practice_area_id,
    spa.id as standardized_practice_area_id
  FROM practice_area_splits pas
  JOIN standardized_practice_areas spa ON spa.name = pas.clean_area_name
)
INSERT INTO practice_area_mappings (
  original_practice_area_id, 
  standardized_practice_area_id, 
  mapping_type, 
  confidence_score
)
SELECT 
  original_practice_area_id,
  standardized_practice_area_id,
  'automatic',
  0.9
FROM area_mappings;

-- Step 4: Add foreign key constraints for data integrity
ALTER TABLE lawyer_practice_areas 
  DROP CONSTRAINT IF EXISTS lawyer_practice_areas_lawyer_id_fkey,
  DROP CONSTRAINT IF EXISTS lawyer_practice_areas_practice_area_id_fkey;

ALTER TABLE lawyer_practice_areas 
  ADD CONSTRAINT lawyer_practice_areas_lawyer_id_fkey 
    FOREIGN KEY (lawyer_id) REFERENCES profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT lawyer_practice_areas_practice_area_id_fkey 
    FOREIGN KEY (practice_area_id) REFERENCES standardized_practice_areas(id) ON DELETE CASCADE;

-- Step 5: Update the database function to work with standardized areas
CREATE OR REPLACE FUNCTION public.get_lawyers_with_practice_areas(
  search_term text DEFAULT NULL,
  location_term text DEFAULT NULL,
  practice_area_ids text[] DEFAULT NULL,
  min_experience integer DEFAULT 0,
  max_experience integer DEFAULT 50,
  gender_filter text DEFAULT NULL,
  sort_by text DEFAULT 'rating',
  limit_count integer DEFAULT 20,
  offset_count integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  first_name text,
  last_name text,
  bio text,
  phone text,
  office_address text,
  office_city text,
  office_state text,
  office_zip text,
  years_experience integer,
  rating numeric,
  review_count integer,
  consultation_fee numeric,
  hourly_rate numeric,
  firm_name text,
  profile_image_url text,
  practice_areas jsonb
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
          'id', spa.id,
          'name', spa.name,
          'slug', spa.slug
        )
      ) FILTER (WHERE spa.id IS NOT NULL),
      '[]'::jsonb
    ) as practice_areas
  FROM public.profiles p
  LEFT JOIN public.lawyer_practice_areas lpa ON p.id = lpa.lawyer_id
  LEFT JOIN public.standardized_practice_areas spa ON lpa.practice_area_id = spa.id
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
         spa.id::text = ANY(practice_area_ids))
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