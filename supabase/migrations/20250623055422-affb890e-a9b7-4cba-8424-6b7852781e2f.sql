
-- Fix: Drop existing policies first, then recreate them
-- This handles the case where some policies might already exist

-- Drop existing policies if they exist (using IF EXISTS to avoid errors)
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can manage user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Authenticated users can view lawyer profiles" ON public.avvo_lawyers;
DROP POLICY IF EXISTS "Only admins can modify lawyer data" ON public.avvo_lawyers;
DROP POLICY IF EXISTS "Authenticated users can view bio extractions" ON public.lawyer_bio_extractions;
DROP POLICY IF EXISTS "Only admins can modify bio extractions" ON public.lawyer_bio_extractions;
DROP POLICY IF EXISTS "Only admins can view subscription audit logs" ON public.subscription_audit_log;
DROP POLICY IF EXISTS "Only system can insert audit logs" ON public.subscription_audit_log;
DROP POLICY IF EXISTS "Users can view their own subscription" ON public.subscribers;
DROP POLICY IF EXISTS "Users can create their own subscription" ON public.subscribers;
DROP POLICY IF EXISTS "Users can update their own subscription" ON public.subscribers;
DROP POLICY IF EXISTS "Only admins can delete subscriptions" ON public.subscribers;

-- Enable Row Level Security on critical tables (this is safe to run multiple times)
ALTER TABLE public.avvo_lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_bio_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- Create restrictive policies for avvo_lawyers
CREATE POLICY "Authenticated users can view lawyer profiles" 
  ON public.avvo_lawyers 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can modify lawyer data" 
  ON public.avvo_lawyers 
  FOR ALL 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create policies for lawyer_bio_extractions
CREATE POLICY "Authenticated users can view bio extractions" 
  ON public.lawyer_bio_extractions 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can modify bio extractions" 
  ON public.lawyer_bio_extractions 
  FOR ALL 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create policies for subscription_audit_log
CREATE POLICY "Only admins can view subscription audit logs" 
  ON public.subscription_audit_log 
  FOR SELECT 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only system can insert audit logs" 
  ON public.subscription_audit_log 
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = changed_by OR public.has_role(auth.uid(), 'admin'));

-- Create policies for user_roles
CREATE POLICY "Users can view their own roles" 
  ON public.user_roles 
  FOR SELECT 
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Only admins can manage user roles" 
  ON public.user_roles 
  FOR ALL 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create policies for subscribers
CREATE POLICY "Users can view their own subscription" 
  ON public.subscribers 
  FOR SELECT 
  TO authenticated
  USING (user_id = auth.uid() OR email = auth.email());

CREATE POLICY "Users can create their own subscription" 
  ON public.subscribers 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR email = auth.email());

CREATE POLICY "Users can update their own subscription" 
  ON public.subscribers 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid() OR email = auth.email())
  WITH CHECK (user_id = auth.uid() OR email = auth.email());

CREATE POLICY "Only admins can delete subscriptions" 
  ON public.subscribers 
  FOR DELETE 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Create security function to validate admin sessions (safe to recreate)
CREATE OR REPLACE FUNCTION public.is_admin_session_valid()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  ) AND auth.uid() IS NOT NULL;
$$;

-- Create audit logging function for security events (safe to recreate)
CREATE OR REPLACE FUNCTION public.log_security_audit(
  action_type text,
  resource_type text,
  resource_id text DEFAULT NULL,
  details jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.subscription_audit_log (
    user_id,
    action,
    new_data,
    changed_by
  ) VALUES (
    auth.uid(),
    action_type || '_' || resource_type,
    jsonb_build_object(
      'resource_id', resource_id,
      'details', details,
      'timestamp', now(),
      'ip_address', current_setting('request.headers', true)::jsonb->>'x-forwarded-for'
    ),
    auth.uid()
  );
END;
$$;
