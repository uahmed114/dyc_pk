-- Fix search_path security issues for all database functions (continued)
-- This prevents schema injection attacks and privilege escalation

-- Update any remaining functions that don't have search_path set
ALTER FUNCTION public.update_lawyers_v2_updated_at() SET search_path = '';
ALTER FUNCTION public.update_blog_posts_updated_at() SET search_path = '';
ALTER FUNCTION public.update_ads_updated_at() SET search_path = '';
ALTER FUNCTION public.has_role(uuid, app_role) SET search_path = '';
ALTER FUNCTION public.update_lawyer_photos_updated_at() SET search_path = '';
ALTER FUNCTION public.find_clean_practice_areas_by_messy_terms(text[]) SET search_path = '';
ALTER FUNCTION public.get_state_lawyer_counts() SET search_path = '';
ALTER FUNCTION public.validate_phone_number(text) SET search_path = '';
ALTER FUNCTION public.validate_url(text) SET search_path = '';
ALTER FUNCTION public.update_avvo_updated_at_column() SET search_path = '';
ALTER FUNCTION public.update_usage_tracking_updated_at() SET search_path = '';
ALTER FUNCTION public.handle_new_user() SET search_path = '';
ALTER FUNCTION public.trigger_set_timestamp() SET search_path = '';
ALTER FUNCTION public.get_profile_by_id(uuid) SET search_path = '';
ALTER FUNCTION public.update_user_profile(uuid, text, text) SET search_path = '';
ALTER FUNCTION public.update_modified_column() SET search_path = '';
ALTER FUNCTION public.find_potential_duplicates(text, text, text, text, text, text, text) SET search_path = '';
ALTER FUNCTION public.process_semicolon_practice_areas(uuid, text) SET search_path = '';
ALTER FUNCTION public.is_admin() SET search_path = '';
ALTER FUNCTION public.validate_email(text) SET search_path = '';
ALTER FUNCTION public.validate_name(text) SET search_path = '';
ALTER FUNCTION public.is_admin_session_valid() SET search_path = '';
ALTER FUNCTION public.log_security_audit(text, text, text, jsonb) SET search_path = '';

-- Add missing RLS policies for tables that have RLS enabled but no policies
-- Only add policies that don't already exist

-- For practice_areas_clean table (if it exists and needs policies)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_areas_clean' AND policyname = 'Public can view active practice areas') THEN
    EXECUTE 'CREATE POLICY "Public can view active practice areas" ON public.practice_areas_clean FOR SELECT USING (is_active = true)';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_areas_clean' AND policyname = 'Admins can manage practice areas') THEN
    EXECUTE 'CREATE POLICY "Admins can manage practice areas" ON public.practice_areas_clean FOR ALL USING (has_role(auth.uid(), ''admin''::app_role)) WITH CHECK (has_role(auth.uid(), ''admin''::app_role))';
  END IF;
END
$$;

-- For practice_area_mappings table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_area_mappings' AND policyname = 'Public can view practice area mappings') THEN
    EXECUTE 'CREATE POLICY "Public can view practice area mappings" ON public.practice_area_mappings FOR SELECT USING (true)';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_area_mappings' AND policyname = 'Admins can manage practice area mappings') THEN
    EXECUTE 'CREATE POLICY "Admins can manage practice area mappings" ON public.practice_area_mappings FOR ALL USING (has_role(auth.uid(), ''admin''::app_role)) WITH CHECK (has_role(auth.uid(), ''admin''::app_role))';
  END IF;
END
$$;