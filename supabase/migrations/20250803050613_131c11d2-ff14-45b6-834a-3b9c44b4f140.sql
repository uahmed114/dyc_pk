-- Create function to get state lawyer counts efficiently
CREATE OR REPLACE FUNCTION public.get_state_lawyer_counts()
RETURNS TABLE(state_code text, lawyer_count bigint)
LANGUAGE sql
STABLE
AS $function$
  SELECT 
    l.state_code,
    COUNT(*) as lawyer_count
  FROM lawyers_v2 l
  WHERE l.state_code IS NOT NULL 
    AND l.state_code != ''
  GROUP BY l.state_code
  ORDER BY lawyer_count DESC;
$function$