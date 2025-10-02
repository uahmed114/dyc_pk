-- Create function to sync lawyer profiles to lawyers table
CREATE OR REPLACE FUNCTION public.sync_lawyer_to_directory(lawyer_profile_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  profile_data RECORD;
BEGIN
  -- Get the lawyer profile data
  SELECT 
    first_name,
    last_name,
    bio,
    phone,
    office_address,
    office_city,
    office_state,
    office_zip,
    firm_name,
    years_experience,
    profile_image_url
  INTO profile_data
  FROM public.profiles 
  WHERE id = lawyer_profile_id AND user_type = 'lawyer';
  
  IF profile_data IS NULL THEN
    RETURN 'Error: Lawyer profile not found';
  END IF;
  
  -- Insert or update in lawyers table
  INSERT INTO public.lawyers (
    name,
    snippet,
    firm,
    city,
    experience,
    phones_1,
    practice_areas_1,
    profile_url
  ) VALUES (
    CONCAT(profile_data.first_name, ' ', profile_data.last_name),
    profile_data.bio,
    profile_data.firm_name,
    profile_data.office_city,
    CONCAT(profile_data.years_experience, ' years'),
    profile_data.phone,
    'General Practice',
    CONCAT('/lawyer/', lawyer_profile_id)
  );
  
  RETURN 'Lawyer synced to directory successfully';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error syncing lawyer: ' || SQLERRM;
END;
$$;

-- Create enhanced search function that combines both tables
CREATE OR REPLACE FUNCTION public.search_all_lawyers(
  search_term text DEFAULT NULL,
  location_term text DEFAULT NULL,
  practice_area_slugs text[] DEFAULT NULL,
  sort_by text DEFAULT 'rating',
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
SET search_path = 'public'
AS $$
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
      WHEN sort_by = 'experience' THEN experience_years
      ELSE rating
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;