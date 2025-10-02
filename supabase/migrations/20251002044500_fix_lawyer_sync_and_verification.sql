-- Fix 1: Update sync_lawyer_to_directory to use UPSERT
CREATE OR REPLACE FUNCTION public.sync_lawyer_to_directory(lawyer_profile_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  profile_data RECORD;
  lawyer_name_label text;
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
  
  -- Use the UUID as the name_label to guarantee uniqueness
  -- This prevents collisions for lawyers with the same name
  lawyer_name_label := lawyer_profile_id::text;
  
  -- Insert or update in lawyers table using UPSERT
  INSERT INTO public.lawyers (
    name,
    name_label,
    snippet,
    professional_statement,
    firm,
    city,
    state,
    experience,
    phones_1,
    practice_areas_1,
    profile_url
  ) VALUES (
    CONCAT(profile_data.first_name, ' ', profile_data.last_name),
    lawyer_name_label,
    profile_data.bio,
    profile_data.bio,
    COALESCE(profile_data.firm_name, ''),
    COALESCE(profile_data.office_city, ''),
    COALESCE(profile_data.office_state, ''),
    CONCAT(COALESCE(profile_data.years_experience::text, '0'), ' years'),
    COALESCE(profile_data.phone, ''),
    'General Practice',
    CONCAT('/lawyers/', lawyer_profile_id)
  )
  ON CONFLICT (name_label) 
  DO UPDATE SET
    name = EXCLUDED.name,
    snippet = EXCLUDED.snippet,
    professional_statement = EXCLUDED.professional_statement,
    firm = EXCLUDED.firm,
    city = EXCLUDED.city,
    state = EXCLUDED.state,
    experience = EXCLUDED.experience,
    phones_1 = EXCLUDED.phones_1,
    practice_areas_1 = EXCLUDED.practice_areas_1,
    profile_url = EXCLUDED.profile_url;
  
  RETURN 'Lawyer synced to directory successfully';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error syncing lawyer: ' || SQLERRM;
END;
$$;

-- Fix 2: Auto-verify newly signed up lawyers
-- Update complete_lawyer_onboarding to set is_verified = true for new signups
CREATE OR REPLACE FUNCTION public.complete_lawyer_onboarding(
  p_user_id uuid,
  p_phone text,
  p_bio text,
  p_years_experience integer,
  p_office_address text,
  p_office_city text,
  p_office_state text,
  p_office_zip text,
  p_license_state text,
  p_bar_number text,
  p_firm_name text,
  p_consultation_fee numeric,
  p_hourly_rate numeric
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Update profile with lawyer details and auto-verify
  UPDATE public.profiles
  SET 
    user_type = 'lawyer',
    phone = p_phone,
    bio = p_bio,
    years_experience = p_years_experience,
    office_address = p_office_address,
    office_city = p_office_city,
    office_state = p_office_state,
    office_zip = p_office_zip,
    license_state = p_license_state,
    bar_number = p_bar_number,
    firm_name = p_firm_name,
    consultation_fee = p_consultation_fee,
    hourly_rate = p_hourly_rate,
    verification_status = 'approved',
    is_verified = true,  -- Auto-verify new lawyer signups
    accepts_new_clients = true
  WHERE id = p_user_id;

  -- Add lawyer role
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (p_user_id, 'lawyer'::app_role, p_user_id)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- Add default availability (Monday to Friday, 9 AM to 5 PM)
  INSERT INTO public.lawyer_availability (lawyer_id, day_of_week, start_time, end_time, is_available)
  VALUES 
    (p_user_id, 1, '09:00:00', '17:00:00', true),
    (p_user_id, 2, '09:00:00', '17:00:00', true),
    (p_user_id, 3, '09:00:00', '17:00:00', true),
    (p_user_id, 4, '09:00:00', '17:00:00', true),
    (p_user_id, 5, '09:00:00', '17:00:00', true)
  ON CONFLICT (lawyer_id, day_of_week) DO NOTHING;

  -- Add default rates
  INSERT INTO public.lawyer_rates (
    lawyer_id,
    practice_area,
    hourly_rate,
    consultation_fee,
    retainer_amount,
    case_minimum,
    accepts_payment_plans,
    currency
  ) VALUES (
    p_user_id,
    'General Practice',
    p_hourly_rate,
    p_consultation_fee,
    p_hourly_rate * 5,
    p_hourly_rate * 2,
    true,
    'USD'
  )
  ON CONFLICT (lawyer_id, practice_area) DO NOTHING;

  -- Sync to lawyers directory table
  PERFORM public.sync_lawyer_to_directory(p_user_id);

  RETURN 'Lawyer onboarding completed successfully';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error during onboarding: ' || SQLERRM;
END;
$$;

-- Fix 3: Manually verify existing lawyers (Harvey Specter, Umair Ahmed)
-- This will make them appear in search results
UPDATE public.profiles
SET 
  is_verified = true,
  verification_status = 'approved',
  accepts_new_clients = true
WHERE 
  user_type = 'lawyer' 
  AND is_verified = false;

-- Fix 4: Re-sync all verified lawyers to the directory
DO $$
DECLARE
  lawyer_record RECORD;
BEGIN
  FOR lawyer_record IN 
    SELECT id FROM public.profiles WHERE user_type = 'lawyer' AND is_verified = true
  LOOP
    PERFORM public.sync_lawyer_to_directory(lawyer_record.id);
  END LOOP;
END $$;
