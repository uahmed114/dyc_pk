-- Complete the lawyer profile setup using the correct user ID lookup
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
WHERE id = (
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
WHERE p.id = (SELECT id FROM auth.users WHERE email = 'qanoon.ua@gmail.com' LIMIT 1)
ON CONFLICT (lawyer_id, practice_area_id) DO NOTHING;