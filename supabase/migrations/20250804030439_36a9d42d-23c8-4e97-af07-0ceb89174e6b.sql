-- Fix search_path security issues for all database functions
-- This prevents schema injection attacks and privilege escalation

-- 1. Update existing functions to include proper search_path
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

-- 2. Add RLS policies for tables that have RLS enabled but no policies
-- Based on the linter results, we need to add policies for tables with missing RLS policies

-- For practice_areas_clean table
CREATE POLICY "Public can view active practice areas" 
ON public.practice_areas_clean 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage practice areas" 
ON public.practice_areas_clean 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- For practice_area_mappings table
CREATE POLICY "Public can view practice area mappings" 
ON public.practice_area_mappings 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage practice area mappings" 
ON public.practice_area_mappings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- For subscription_audit_log table
CREATE POLICY "Users can view own audit logs" 
ON public.subscription_audit_log 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can insert audit logs" 
ON public.subscription_audit_log 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all audit logs" 
ON public.subscription_audit_log 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- For usage_tracking table  
CREATE POLICY "Users can view own usage" 
ON public.usage_tracking 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can track usage" 
ON public.usage_tracking 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update own usage" 
ON public.usage_tracking 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all usage" 
ON public.usage_tracking 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- For subscription_management table
CREATE POLICY "Users can view own subscriptions" 
ON public.subscription_management 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own subscriptions" 
ON public.subscription_management 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "System can insert subscriptions" 
ON public.subscription_management 
FOR INSERT 
WITH CHECK (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage all subscriptions" 
ON public.subscription_management 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));