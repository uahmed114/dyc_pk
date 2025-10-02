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

-- Step 3: Create practice area mappings - convert text ID to UUID
WITH practice_area_splits AS (
  SELECT 
    pa.id::uuid as original_practice_area_id,  -- Cast text to uuid
    TRIM(unnest(string_to_array(pa.clean_practice_areas, ','))) as clean_area_name
  FROM practice_areas pa
  WHERE pa.clean_practice_areas IS NOT NULL
    AND pa.id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'  -- Only valid UUIDs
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