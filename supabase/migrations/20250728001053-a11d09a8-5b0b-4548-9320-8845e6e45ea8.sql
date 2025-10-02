-- Remove NOT NULL constraints to allow null values
ALTER TABLE lawyers_v2 
ALTER COLUMN display_name DROP NOT NULL,
ALTER COLUMN legacy_row_number DROP NOT NULL;

-- Create function to find potential duplicates
CREATE OR REPLACE FUNCTION find_potential_duplicates(
  p_email TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_first_name TEXT DEFAULT NULL,
  p_last_name TEXT DEFAULT NULL,
  p_business_name TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_state_code TEXT DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  display_name TEXT,
  email TEXT,
  phone_number TEXT,
  match_type TEXT,
  confidence_score NUMERIC
) 
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    l.id,
    l.display_name,
    l.email,
    l.phone_number,
    CASE 
      WHEN l.email IS NOT NULL AND LOWER(l.email) = LOWER(p_email) THEN 'email_exact'
      WHEN l.phone_number IS NOT NULL AND l.phone_number = p_phone THEN 'phone_exact'
      WHEN l.first_name IS NOT NULL AND l.last_name IS NOT NULL 
           AND LOWER(l.first_name) = LOWER(p_first_name) 
           AND LOWER(l.last_name) = LOWER(p_last_name)
           AND (l.city IS NULL OR p_city IS NULL OR LOWER(l.city) = LOWER(p_city))
           THEN 'name_location'
      WHEN l.business_name IS NOT NULL AND LOWER(l.business_name) = LOWER(p_business_name) THEN 'business_name'
      ELSE 'no_match'
    END as match_type,
    CASE 
      WHEN l.email IS NOT NULL AND LOWER(l.email) = LOWER(p_email) THEN 1.0
      WHEN l.phone_number IS NOT NULL AND l.phone_number = p_phone THEN 0.9
      WHEN l.first_name IS NOT NULL AND l.last_name IS NOT NULL 
           AND LOWER(l.first_name) = LOWER(p_first_name) 
           AND LOWER(l.last_name) = LOWER(p_last_name)
           AND (l.city IS NULL OR p_city IS NULL OR LOWER(l.city) = LOWER(p_city))
           THEN 0.8
      WHEN l.business_name IS NOT NULL AND LOWER(l.business_name) = LOWER(p_business_name) THEN 0.7
      ELSE 0.0
    END as confidence_score
  FROM lawyers_v2 l
  WHERE 
    (p_email IS NOT NULL AND l.email IS NOT NULL AND LOWER(l.email) = LOWER(p_email))
    OR (p_phone IS NOT NULL AND l.phone_number IS NOT NULL AND l.phone_number = p_phone)
    OR (p_first_name IS NOT NULL AND p_last_name IS NOT NULL 
        AND l.first_name IS NOT NULL AND l.last_name IS NOT NULL
        AND LOWER(l.first_name) = LOWER(p_first_name) 
        AND LOWER(l.last_name) = LOWER(p_last_name))
    OR (p_business_name IS NOT NULL AND l.business_name IS NOT NULL 
        AND LOWER(l.business_name) = LOWER(p_business_name))
  ORDER BY confidence_score DESC
  LIMIT 5;
END;
$$;

-- Create function to process semicolon practice areas
CREATE OR REPLACE FUNCTION process_semicolon_practice_areas(
  p_lawyer_id UUID,
  p_practice_areas_text TEXT
)
RETURNS TABLE(
  mapped_count INTEGER,
  created_count INTEGER,
  total_processed INTEGER
) 
LANGUAGE plpgsql
AS $$
DECLARE
  practice_area_item TEXT;
  practice_areas_array TEXT[];
  clean_pa_result RECORD;
  mapped_count_var INTEGER := 0;
  created_count_var INTEGER := 0;
  total_processed_var INTEGER := 0;
BEGIN
  -- Return early if input is null or empty
  IF p_practice_areas_text IS NULL OR TRIM(p_practice_areas_text) = '' THEN
    RETURN QUERY SELECT 0, 0, 0;
    RETURN;
  END IF;

  -- Split the semicolon-separated practice areas
  practice_areas_array := string_to_array(p_practice_areas_text, ';');
  
  -- Process each practice area
  FOREACH practice_area_item IN ARRAY practice_areas_array
  LOOP
    -- Clean and trim the practice area name
    practice_area_item := TRIM(practice_area_item);
    
    -- Skip empty items
    IF practice_area_item = '' THEN
      CONTINUE;
    END IF;
    
    total_processed_var := total_processed_var + 1;
    
    -- Try to find existing clean practice area mapping
    SELECT INTO clean_pa_result
      pac.id, pac.name, pac.slug
    FROM practice_areas_clean pac
    JOIN practice_area_mappings pam ON pac.id = pam.clean_practice_area_id
    WHERE LOWER(pam.messy_term) = LOWER(practice_area_item)
    AND pac.is_active = true
    LIMIT 1;
    
    -- If found, use existing mapping
    IF clean_pa_result.id IS NOT NULL THEN
      -- Insert lawyer-practice area relationship if not exists
      INSERT INTO lawyer_clean_practice_areas (lawyer_v2_id, clean_practice_area_id, source_type, confidence_score)
      VALUES (p_lawyer_id, clean_pa_result.id, 'csv_upload', 1.0)
      ON CONFLICT (lawyer_v2_id, clean_practice_area_id) DO NOTHING;
      
      mapped_count_var := mapped_count_var + 1;
    ELSE
      -- Try to find by name similarity in clean practice areas
      SELECT INTO clean_pa_result
        id, name, slug
      FROM practice_areas_clean
      WHERE LOWER(name) = LOWER(practice_area_item)
      AND is_active = true
      LIMIT 1;
      
      IF clean_pa_result.id IS NOT NULL THEN
        -- Create new mapping
        INSERT INTO practice_area_mappings (clean_practice_area_id, messy_term, confidence_score)
        VALUES (clean_pa_result.id, practice_area_item, 0.8)
        ON CONFLICT (clean_practice_area_id, messy_term) DO NOTHING;
        
        -- Insert lawyer-practice area relationship
        INSERT INTO lawyer_clean_practice_areas (lawyer_v2_id, clean_practice_area_id, source_type, confidence_score)
        VALUES (p_lawyer_id, clean_pa_result.id, 'csv_upload', 0.8)
        ON CONFLICT (lawyer_v2_id, clean_practice_area_id) DO NOTHING;
        
        created_count_var := created_count_var + 1;
      END IF;
    END IF;
  END LOOP;
  
  RETURN QUERY SELECT mapped_count_var, created_count_var, total_processed_var;
END;
$$;