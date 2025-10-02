-- Enable RLS on lawyers table and add policy for public read access
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;

-- Create policy to allow everyone to view lawyer data
CREATE POLICY "Everyone can view lawyers" 
ON public.lawyers 
FOR SELECT 
USING (true);