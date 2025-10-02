-- Add RLS policies for admins to manage practice areas
CREATE POLICY "Admins can manage practice areas" 
ON public.practice_areas 
FOR ALL 
USING (get_current_user_role() = 'admin') 
WITH CHECK (get_current_user_role() = 'admin');