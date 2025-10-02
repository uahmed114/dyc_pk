-- Create a comprehensive lawyer onboarding function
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
  -- Update profile with lawyer details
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
    verification_status = 'pending',
    is_verified = false,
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