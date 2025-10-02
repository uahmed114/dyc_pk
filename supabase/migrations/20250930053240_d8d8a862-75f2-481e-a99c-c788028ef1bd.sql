-- First, let's modify the function to work with our current setup
-- We'll create a simpler approach that just updates an existing user's profile to be a lawyer

CREATE OR REPLACE FUNCTION public.convert_user_to_lawyer(user_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Get the user ID from auth.users based on email
  SELECT id INTO user_uuid 
  FROM auth.users 
  WHERE email = user_email;
  
  IF user_uuid IS NULL THEN
    RETURN 'Error: No user found with email ' || user_email || '. Please sign up first, then run this function.';
  END IF;
  
  -- Update the user's profile to be a lawyer
  UPDATE public.profiles 
  SET 
    user_type = 'lawyer',
    bio = 'Experienced attorney providing comprehensive legal services. Specializing in business law, contracts, and legal consultation.',
    years_experience = 5,
    office_address = '123 Legal Street, Suite 400',
    office_city = 'Los Angeles',
    office_state = 'CA',
    office_zip = '90210',
    license_state = 'CA',
    bar_number = 'CA123456789',
    is_verified = true,
    verification_status = 'verified',
    profile_image_url = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face',
    phone = '+1-555-DEMO',
    consultation_fee = 150.00,
    hourly_rate = 350.00,
    firm_name = 'Martinez Legal Group'
  WHERE id = user_uuid;
  
  -- Add lawyer role
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (user_uuid, 'lawyer'::app_role, user_uuid)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Add lawyer availability (Monday to Friday, 9 AM to 5 PM)
  INSERT INTO public.lawyer_availability (lawyer_id, day_of_week, start_time, end_time, is_available)
  VALUES 
    (user_uuid, 1, '09:00:00', '17:00:00', true), -- Monday
    (user_uuid, 2, '09:00:00', '17:00:00', true), -- Tuesday
    (user_uuid, 3, '09:00:00', '17:00:00', true), -- Wednesday
    (user_uuid, 4, '09:00:00', '17:00:00', true), -- Thursday
    (user_uuid, 5, '09:00:00', '17:00:00', true)  -- Friday
  ON CONFLICT (lawyer_id, day_of_week) DO NOTHING;
  
  -- Add lawyer rates
  INSERT INTO public.lawyer_rates (
    lawyer_id,
    practice_area,
    hourly_rate,
    consultation_fee,
    retainer_amount,
    case_minimum,
    accepts_payment_plans,
    currency
  ) VALUES 
    (user_uuid, 'Business Law', 350.00, 150.00, 2500.00, 1000.00, true, 'USD'),
    (user_uuid, 'Contract Law', 300.00, 150.00, 2000.00, 800.00, true, 'USD'),
    (user_uuid, 'General Practice', 275.00, 125.00, 1500.00, 500.00, true, 'USD')
  ON CONFLICT (lawyer_id, practice_area) DO NOTHING;
  
  RETURN 'Successfully converted user ' || user_email || ' (ID: ' || user_uuid::TEXT || ') to lawyer with full profile setup.';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error converting user to lawyer: ' || SQLERRM;
END;
$$;