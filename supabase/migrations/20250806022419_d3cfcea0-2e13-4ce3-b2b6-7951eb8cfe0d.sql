-- Fix critical security issue: Enable RLS on backup table
ALTER TABLE public.lawyer_education_details_backup4 ENABLE ROW LEVEL SECURITY;

-- Add admin-only policies for backup table
CREATE POLICY "Only admins can view backup education details"
ON public.lawyer_education_details_backup4
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Only admins can manage backup education details"
ON public.lawyer_education_details_backup4
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add security constraints to ads table for additional protection
ALTER TABLE public.ads ADD CONSTRAINT ads_name_length_check CHECK (length(name) <= 200);
ALTER TABLE public.ads ADD CONSTRAINT ads_ad_code_length_check CHECK (length(ad_code) <= 50000);