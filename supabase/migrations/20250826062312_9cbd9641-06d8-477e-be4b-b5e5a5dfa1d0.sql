-- First, let's check if we need to add any client information fields to the cases table
-- Adding client contact information fields to cases table for lawyer case creation

ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_first_name TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_last_name TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_email TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_phone TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_address TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_city TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_state TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS client_zip TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS preferred_communication TEXT DEFAULT 'email';
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS statute_limitations_date DATE;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS referral_source TEXT;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS conflict_check_completed BOOLEAN DEFAULT false;
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS initial_notes TEXT;