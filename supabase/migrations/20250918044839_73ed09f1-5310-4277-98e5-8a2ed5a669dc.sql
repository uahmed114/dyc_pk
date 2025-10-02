-- Create standardized practice areas table
CREATE TABLE public.standardized_practice_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create practice area mappings table
CREATE TABLE public.practice_area_mappings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  original_practice_area_id UUID NOT NULL REFERENCES public.practice_areas(id),
  standardized_practice_area_id UUID NOT NULL REFERENCES public.standardized_practice_areas(id),
  mapping_type TEXT NOT NULL DEFAULT 'automatic', -- 'automatic', 'manual', 'fuzzy_match', 'keyword_extraction'
  confidence_score DECIMAL(3,2) DEFAULT 0.8,
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(original_practice_area_id, standardized_practice_area_id)
);

-- Enable RLS
ALTER TABLE public.standardized_practice_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_area_mappings ENABLE ROW LEVEL SECURITY;

-- RLS policies for standardized_practice_areas
CREATE POLICY "Everyone can view standardized practice areas" 
ON public.standardized_practice_areas 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage standardized practice areas" 
ON public.standardized_practice_areas 
FOR ALL 
USING (get_current_user_role() = 'admin')
WITH CHECK (get_current_user_role() = 'admin');

-- RLS policies for practice_area_mappings
CREATE POLICY "Everyone can view practice area mappings" 
ON public.practice_area_mappings 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage practice area mappings" 
ON public.practice_area_mappings 
FOR ALL 
USING (get_current_user_role() = 'admin')
WITH CHECK (get_current_user_role() = 'admin');

-- Add update trigger for standardized_practice_areas
CREATE TRIGGER update_standardized_practice_areas_updated_at
BEFORE UPDATE ON public.standardized_practice_areas
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial standardized practice areas
INSERT INTO public.standardized_practice_areas (name, slug, description, sort_order) VALUES
('Family Law', 'family-law', 'Divorce, child custody, adoption, and other family matters', 1),
('Criminal Defense', 'criminal-defense', 'Criminal charges, DUI/DWI, and defense representation', 2),
('Personal Injury', 'personal-injury', 'Car accidents, slip and fall, medical malpractice', 3),
('Business Law', 'business-law', 'Corporate law, contracts, business formation', 4),
('Real Estate', 'real-estate', 'Property transactions, real estate disputes', 5),
('Immigration', 'immigration', 'Visa applications, citizenship, deportation defense', 6),
('Employment Law', 'employment-law', 'Workplace disputes, wrongful termination, discrimination', 7),
('Estate Planning', 'estate-planning', 'Wills, trusts, probate, estate administration', 8),
('Bankruptcy', 'bankruptcy', 'Chapter 7, Chapter 13, debt relief', 9),
('Civil Litigation', 'civil-litigation', 'General civil disputes and litigation', 10),
('Intellectual Property', 'intellectual-property', 'Patents, trademarks, copyrights', 11),
('Tax Law', 'tax-law', 'Tax disputes, IRS representation, tax planning', 12),
('Medical Malpractice', 'medical-malpractice', 'Healthcare negligence and malpractice claims', 13),
('Workers Compensation', 'workers-compensation', 'Workplace injury claims', 14),
('Social Security Disability', 'social-security-disability', 'Disability benefits and appeals', 15),
('Environmental Law', 'environmental-law', 'Environmental regulations and compliance', 16),
('Construction Law', 'construction-law', 'Construction disputes and contracts', 17),
('Insurance Law', 'insurance-law', 'Insurance claims and disputes', 18),
('Contract Law', 'contract-law', 'Contract drafting, review, and disputes', 19),
('Administrative Law', 'administrative-law', 'Government agency proceedings', 20),
('Appeals', 'appeals', 'Appellate court representation', 21),
('Constitutional Law', 'constitutional-law', 'Constitutional rights and civil liberties', 22),
('Education Law', 'education-law', 'School discipline, special education, student rights', 23),
('Elder Law', 'elder-law', 'Seniors legal issues, Medicare, long-term care', 24),
('Entertainment Law', 'entertainment-law', 'Media, sports, and entertainment legal issues', 25),
('Health Law', 'health-law', 'Healthcare regulations and compliance', 26),
('International Law', 'international-law', 'Cross-border legal matters', 27),
('Military Law', 'military-law', 'Military justice and veterans affairs', 28),
('Municipal Law', 'municipal-law', 'Local government and municipal issues', 29),
('Securities Law', 'securities-law', 'Investment and securities regulations', 30);