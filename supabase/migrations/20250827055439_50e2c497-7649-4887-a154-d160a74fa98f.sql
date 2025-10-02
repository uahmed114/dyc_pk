-- Fix the get_lawyers_with_practice_areas function to handle JSON/JSONB properly
CREATE OR REPLACE FUNCTION public.get_lawyers_with_practice_areas(
  search_term text DEFAULT NULL::text, 
  location_term text DEFAULT NULL::text, 
  practice_area_ids text[] DEFAULT NULL::text[], 
  min_experience integer DEFAULT 0, 
  max_experience integer DEFAULT 50, 
  gender_filter text DEFAULT NULL::text, 
  sort_by text DEFAULT 'rating'::text, 
  limit_count integer DEFAULT 20, 
  offset_count integer DEFAULT 0
)
RETURNS TABLE(
  id uuid, 
  first_name text, 
  last_name text, 
  bio text, 
  phone text, 
  office_address text, 
  office_city text, 
  office_state text, 
  office_zip text, 
  years_experience integer, 
  rating numeric, 
  review_count integer, 
  consultation_fee numeric, 
  hourly_rate numeric, 
  firm_name text, 
  profile_image_url text, 
  practice_areas jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.first_name,
    p.last_name,
    p.bio,
    p.phone,
    p.office_address,
    p.office_city,
    p.office_state,
    p.office_zip,
    p.years_experience,
    p.rating,
    p.review_count,
    p.consultation_fee,
    p.hourly_rate,
    p.firm_name,
    p.profile_image_url,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', pa.id,
            'name', pa.name,
            'slug', pa.slug
          )
        )
        FROM public.lawyer_practice_areas lpa
        JOIN public.practice_areas pa ON lpa.practice_area_id = pa.id
        WHERE lpa.lawyer_id = p.id
      ),
      '[]'::jsonb
    ) as practice_areas
  FROM public.profiles p
  WHERE 
    p.user_type = 'lawyer' 
    AND p.is_verified = true
    AND p.accepts_new_clients = true
    AND (search_term IS NULL OR 
         p.first_name ILIKE '%' || search_term || '%' OR 
         p.last_name ILIKE '%' || search_term || '%' OR
         p.bio ILIKE '%' || search_term || '%' OR
         p.firm_name ILIKE '%' || search_term || '%')
    AND (location_term IS NULL OR 
         p.office_city ILIKE '%' || location_term || '%' OR
         p.office_state ILIKE '%' || location_term || '%')
    AND (practice_area_ids IS NULL OR 
         EXISTS (
           SELECT 1 FROM public.lawyer_practice_areas lpa 
           WHERE lpa.lawyer_id = p.id 
           AND lpa.practice_area_id::text = ANY(practice_area_ids)
         ))
    AND (p.years_experience >= min_experience AND p.years_experience <= max_experience)
  ORDER BY 
    CASE 
      WHEN sort_by = 'rating' THEN p.rating 
      WHEN sort_by = 'experience' THEN p.years_experience::decimal
      WHEN sort_by = 'reviews' THEN p.review_count::decimal
      ELSE p.rating 
    END DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$function$;

-- Complete the lawyer profile setup
UPDATE public.profiles 
SET 
  is_verified = true,
  office_city = 'Los Angeles',
  office_state = 'CA',
  office_address = '123 Legal Street, Suite 400',
  office_zip = '90210',
  bio = 'Experienced attorney providing comprehensive legal services. Specializing in business law, contracts, and legal consultation.',
  years_experience = 8,
  firm_name = 'Drop Your Case Legal Services',
  consultation_fee = 150.00,
  hourly_rate = 350.00,
  rating = 4.8,
  review_count = 25
WHERE email = 'qanoon.ua@gmail.com' OR id = (
  SELECT id FROM auth.users WHERE email = 'qanoon.ua@gmail.com' LIMIT 1
);

-- Add practice areas if they don't exist
INSERT INTO public.practice_areas (id, name, slug, description) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'Business Law', 'business-law', 'Corporate law, business formation, contracts, and commercial litigation'),
('550e8400-e29b-41d4-a716-446655440002', 'Contract Law', 'contract-law', 'Contract drafting, review, negotiation, and dispute resolution'),
('550e8400-e29b-41d4-a716-446655440003', 'Civil Litigation', 'civil-litigation', 'Civil lawsuits, dispute resolution, and court representation')
ON CONFLICT (slug) DO NOTHING;

-- Associate practice areas with the lawyer profile
INSERT INTO public.lawyer_practice_areas (lawyer_id, practice_area_id) 
SELECT 
  p.id,
  pa.id
FROM public.profiles p
CROSS JOIN (
  SELECT id FROM public.practice_areas 
  WHERE slug IN ('business-law', 'contract-law', 'civil-litigation')
) pa
WHERE (p.first_name = 'Test' AND p.last_name = 'Lawyer') 
   OR p.id = (SELECT id FROM auth.users WHERE email = 'qanoon.ua@gmail.com' LIMIT 1)
ON CONFLICT (lawyer_id, practice_area_id) DO NOTHING;