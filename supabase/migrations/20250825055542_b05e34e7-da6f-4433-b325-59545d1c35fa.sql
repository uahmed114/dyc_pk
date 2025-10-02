-- Function to assign admin role to a user (use this in the SQL editor with your user ID)
CREATE OR REPLACE FUNCTION public.assign_admin_role(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Insert admin role for the specified user
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (target_user_id, 'admin'::app_role, target_user_id)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$;

-- Function to create a test lawyer account with auth user
CREATE OR REPLACE FUNCTION public.create_test_lawyer()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  new_user_id UUID;
  temp_email TEXT;
  temp_password TEXT;
BEGIN
  -- Generate a test lawyer ID
  new_user_id := gen_random_uuid();
  temp_email := 'testlawyer@dropyourcase.com';
  temp_password := 'TestLawyer123!';
  
  -- Note: In production, you would create the auth user first
  -- For now, just create the profile entry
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
    verification_status
  ) VALUES (
    new_user_id,
    'John',
    'TestLawyer',
    'lawyer',
    '+1-555-TEST',
    'Test lawyer account for platform testing and demonstration purposes.',
    8,
    '456 Legal Avenue, Suite 200',
    'Los Angeles',
    'CA',
    '90210',
    'CA',
    'CA987654321',
    true,
    'verified'
  );
  
  -- Add lawyer role
  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (new_user_id, 'lawyer'::app_role, new_user_id);
  
  RETURN 'Test lawyer created with ID: ' || new_user_id::TEXT || 
         '. Email: ' || temp_email || 
         '. Note: You need to create the auth user manually in Supabase Auth.';
EXCEPTION
  WHEN OTHERS THEN
    RETURN 'Error creating test lawyer: ' || SQLERRM;
END;
$$;