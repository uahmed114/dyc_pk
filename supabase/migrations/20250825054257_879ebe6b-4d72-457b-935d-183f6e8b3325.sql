-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'lawyer', 'client');

-- Create user_roles table for role management
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    assigned_by UUID REFERENCES auth.users(id),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT public.has_role(_user_id, 'admin'::app_role)
$$;

-- Create RLS policies for user_roles
CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Create a test lawyer profile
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
    gen_random_uuid(),
    'John',
    'Lawyer',
    'lawyer',
    '+1-555-0123',
    'Experienced attorney specializing in corporate law and litigation. Over 10 years of practice with a focus on business transactions and contract disputes.',
    10,
    '123 Legal Street, Suite 500',
    'New York',
    'NY',
    '10001',
    'NY',
    'NY12345678',
    true,
    'verified'
);

-- Get the lawyer profile ID for user_roles insertion
DO $$
DECLARE
    lawyer_profile_id UUID;
BEGIN
    SELECT id INTO lawyer_profile_id 
    FROM public.profiles 
    WHERE first_name = 'John' AND last_name = 'Lawyer' AND user_type = 'lawyer';
    
    -- Add lawyer role
    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (lawyer_profile_id, 'lawyer'::app_role, lawyer_profile_id);
END $$;

-- Update the get_current_user_role function to check user_roles table
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    CASE 
      WHEN public.has_role(auth.uid(), 'admin'::app_role) THEN 'admin'
      WHEN public.has_role(auth.uid(), 'lawyer'::app_role) THEN 'lawyer'
      ELSE 'client'
    END;
$$;