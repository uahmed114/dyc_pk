-- Fix RLS policy issue - ensure all tables have proper policies

-- Enable RLS for practice_areas table if not already enabled
ALTER TABLE practice_areas ENABLE ROW LEVEL SECURITY;

-- Add RLS policy for practice_areas table (public read access)
CREATE POLICY "Everyone can view practice areas" 
ON practice_areas 
FOR SELECT 
USING (true);

-- Verify other tables have proper RLS policies already set up
-- (standardized_practice_areas, practice_area_mappings, lawyer_practice_areas already have policies)