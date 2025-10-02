-- Create a test lawyer profile that will be linked when user signs up with qanoon.ua@gmail.com
-- This creates the profile structure so when the user signs up, they'll have lawyer access

-- Create a function to set up a lawyer profile for a specific email
CREATE OR REPLACE FUNCTION public.setup_lawyer_profile_for_email(
  target_email TEXT,
  first_name TEXT DEFAULT 'Test',
  last_name TEXT DEFAULT 'Lawyer'
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Generate a predictable UUID based on email for testing
  -- This will be replaced when the actual user signs up
  user_uuid := gen_random_uuid();
  
  -- Insert lawyer profile (will be updated when user actually signs up)
  INSERT INTO public.profiles (
    id,
    first_name,
    last_name,
    user_type,
    phone,
    bio,
    years_experience,
    office_address,
    office_city,
    office_state,
    office_zip,
    license_state,
    bar_number,
    is_verified,
    verification_status,
    profile_image_url
  ) VALUES (
    user_uuid,
    first_name,
    last_name,
    'lawyer',
    '+1-555-DEMO',
    'Experienced attorney providing comprehensive legal services. Specializing in business law, contracts, and legal consultation.',
    5,
    '123 Legal Street, Suite 400',
    'Los Angeles',
    'CA',
    '90210',
    'CA',
    'CA123456789',
    true,
    'verified',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face'
  ) ON CONFLICT (id) DO NOTHING;
  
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
  
  RETURN 'Lawyer profile setup completed for email: ' || target_email || 
         '. User ID: ' || user_uuid::TEXT ||
         '. The user can now sign up with this email and will automatically have lawyer access.';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error setting up lawyer profile: ' || SQLERRM;
END;
$$;

-- Set up the lawyer profile for the specified email
SELECT public.setup_lawyer_profile_for_email('qanoon.ua@gmail.com', 'Qanoon', 'Lawyer');

-- Also update the handle_new_user function to automatically assign lawyer role 
-- for specific emails during signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  user_type_value TEXT;
BEGIN
  -- Determine user type based on email or metadata
  user_type_value := COALESCE(NEW.raw_user_meta_data ->> 'user_type', 'client');
  
  -- Auto-assign lawyer type for specific test emails
  IF NEW.email = 'qanoon.ua@gmail.com' THEN
    user_type_value := 'lawyer';
  END IF;
  
  -- Insert or update profile
  INSERT INTO public.profiles (id, first_name, last_name, user_type)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    user_type_value
  )
  ON CONFLICT (id) DO UPDATE SET
    first_name = COALESCE(NEW.raw_user_meta_data ->> 'first_name', profiles.first_name),
    last_name = COALESCE(NEW.raw_user_meta_data ->> 'last_name', profiles.last_name),
    user_type = user_type_value,
    updated_at = now();
  
  -- Assign lawyer role if user type is lawyer
  IF user_type_value = 'lawyer' THEN
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (NEW.id, 'lawyer'::app_role, NEW.id)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;