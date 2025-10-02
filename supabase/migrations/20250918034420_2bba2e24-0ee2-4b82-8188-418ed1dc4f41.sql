-- Create a direct connection table between scraped lawyers and practice areas
CREATE TABLE public.lawyers_practice_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_rowid INTEGER NOT NULL, -- References lawyers table rowid
  practice_area_id UUID NOT NULL REFERENCES public.practice_areas(id),
  confidence_score DECIMAL(3,2) DEFAULT 0.8,
  extraction_source TEXT DEFAULT 'bio_text',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for the new table
ALTER TABLE public.lawyers_practice_areas ENABLE ROW LEVEL SECURITY;

-- Create policy to allow everyone to view lawyer practice area connections
CREATE POLICY "Everyone can view lawyer practice areas" 
ON public.lawyers_practice_areas 
FOR SELECT 
USING (true);

-- Create policy for admins to manage connections
CREATE POLICY "Admins can manage lawyer practice areas" 
ON public.lawyers_practice_areas 
FOR ALL 
USING (get_current_user_role() = 'admin')
WITH CHECK (get_current_user_role() = 'admin');

-- Add index for efficient lookups
CREATE INDEX idx_lawyers_practice_areas_lawyer_rowid ON public.lawyers_practice_areas(lawyer_rowid);
CREATE INDEX idx_lawyers_practice_areas_practice_area_id ON public.lawyers_practice_areas(practice_area_id);

-- Clean up poor quality practice areas - delete generic/meaningless entries
DELETE FROM public.practice_areas 
WHERE name ILIKE '%all legal%' 
   OR name ILIKE '%legal matters%' 
   OR name ILIKE '%general practice%'
   OR name ILIKE '%legal services%'
   OR name ILIKE '%legal advice%'
   OR name ILIKE '%legal consultation%'
   OR name ILIKE '%legal help%'
   OR name ILIKE '%law office%'
   OR name ILIKE '%attorney%'
   OR name ILIKE '%lawyer%'
   OR name ILIKE '%legal firm%'
   OR LENGTH(name) < 5
   OR name ILIKE '%etc%'
   OR name ILIKE '%and%and%'
   OR name ILIKE '%,%,%';

-- Insert standardized practice areas that are commonly missing
INSERT INTO public.practice_areas (name, slug, description) VALUES
('Criminal Defense', 'criminal-defense', 'Defense against criminal charges including DUI, theft, assault, and other criminal matters'),
('Personal Injury', 'personal-injury', 'Representation for accident victims, medical malpractice, and injury claims'),
('Family Law', 'family-law', 'Divorce, custody, child support, adoption, and other family legal matters'),
('Business Law', 'business-law', 'Corporate formation, contracts, employment law, and business litigation'),
('Real Estate Law', 'real-estate-law', 'Property transactions, landlord-tenant disputes, and real estate litigation'),
('Immigration Law', 'immigration-law', 'Visa applications, citizenship, deportation defense, and immigration appeals'),
('Employment Law', 'employment-law', 'Workplace discrimination, wrongful termination, and labor disputes'),
('Bankruptcy Law', 'bankruptcy-law', 'Chapter 7 and Chapter 13 bankruptcy filings and debt relief'),
('Estate Planning', 'estate-planning', 'Wills, trusts, probate, and estate administration'),
('Civil Litigation', 'civil-litigation', 'Court representation for civil disputes and lawsuits')
ON CONFLICT (slug) DO NOTHING;