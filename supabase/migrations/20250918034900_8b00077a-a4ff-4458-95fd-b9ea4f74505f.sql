-- Recreate the lawyers_practice_areas table with correct structure
DROP TABLE IF EXISTS public.lawyers_practice_areas;

CREATE TABLE public.lawyers_practice_areas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_name_label TEXT NOT NULL, -- References lawyers table name_label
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
CREATE INDEX idx_lawyers_practice_areas_lawyer_name_label ON public.lawyers_practice_areas(lawyer_name_label);
CREATE INDEX idx_lawyers_practice_areas_practice_area_id ON public.lawyers_practice_areas(practice_area_id);