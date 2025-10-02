-- Create improved state lawyer counts function that shows all states
-- First, let's create a complete states table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.us_states (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

-- Insert all 50 states + DC if not exists
INSERT INTO public.us_states (code, name) VALUES
  ('AL', 'Alabama'),
  ('AK', 'Alaska'),
  ('AZ', 'Arizona'),
  ('AR', 'Arkansas'),
  ('CA', 'California'),
  ('CO', 'Colorado'),
  ('CT', 'Connecticut'),
  ('DE', 'Delaware'),
  ('FL', 'Florida'),
  ('GA', 'Georgia'),
  ('HI', 'Hawaii'),
  ('ID', 'Idaho'),
  ('IL', 'Illinois'),
  ('IN', 'Indiana'),
  ('IA', 'Iowa'),
  ('KS', 'Kansas'),
  ('KY', 'Kentucky'),
  ('LA', 'Louisiana'),
  ('ME', 'Maine'),
  ('MD', 'Maryland'),
  ('MA', 'Massachusetts'),
  ('MI', 'Michigan'),
  ('MN', 'Minnesota'),
  ('MS', 'Mississippi'),
  ('MO', 'Missouri'),
  ('MT', 'Montana'),
  ('NE', 'Nebraska'),
  ('NV', 'Nevada'),
  ('NH', 'New Hampshire'),
  ('NJ', 'New Jersey'),
  ('NM', 'New Mexico'),
  ('NY', 'New York'),
  ('NC', 'North Carolina'),
  ('ND', 'North Dakota'),
  ('OH', 'Ohio'),
  ('OK', 'Oklahoma'),
  ('OR', 'Oregon'),
  ('PA', 'Pennsylvania'),
  ('RI', 'Rhode Island'),
  ('SC', 'South Carolina'),
  ('SD', 'South Dakota'),
  ('TN', 'Tennessee'),
  ('TX', 'Texas'),
  ('UT', 'Utah'),
  ('VT', 'Vermont'),
  ('VA', 'Virginia'),
  ('WA', 'Washington'),
  ('WV', 'West Virginia'),
  ('WI', 'Wisconsin'),
  ('WY', 'Wyoming'),
  ('DC', 'District of Columbia')
ON CONFLICT (code) DO NOTHING;

-- Create RLS policies for the states table
ALTER TABLE public.us_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view states" ON public.us_states
  FOR SELECT USING (true);

-- Update the existing function to include all states, even those with 0 lawyers
CREATE OR REPLACE FUNCTION public.get_all_states_with_lawyer_counts()
 RETURNS TABLE(state_code text, state_name text, lawyer_count bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  SELECT 
    s.code as state_code,
    s.name as state_name,
    COALESCE(lawyer_counts.lawyer_count, 0) as lawyer_count
  FROM public.us_states s
  LEFT JOIN (
    SELECT 
      l.state_code,
      COUNT(*) as lawyer_count
    FROM lawyers_v2 l
    WHERE l.state_code IS NOT NULL 
      AND l.state_code != ''
    GROUP BY l.state_code
  ) lawyer_counts ON s.code = lawyer_counts.state_code
  ORDER BY lawyer_count DESC, s.name ASC;
$function$;