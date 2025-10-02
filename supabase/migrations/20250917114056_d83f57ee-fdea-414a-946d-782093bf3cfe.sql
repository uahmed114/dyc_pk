-- Create RLS policy to allow public read access to lawyers table
CREATE POLICY "Everyone can view lawyers" 
ON public.lawyers 
FOR SELECT 
USING (true);