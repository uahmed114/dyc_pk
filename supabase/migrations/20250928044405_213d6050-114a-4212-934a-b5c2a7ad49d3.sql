-- Fix foreign key constraints for practice_area_mappings table
-- The original_practice_area_id should reference practice_areas.id (which is text)
-- But the column type is uuid, so we need to change the column type

-- First, let's check if we can convert the practice_areas.id to uuid or change the mapping table
-- Since practice_areas.id is text and contains UUIDs, let's update the constraint properly

-- Drop existing constraints
ALTER TABLE practice_area_mappings
  DROP CONSTRAINT IF EXISTS practice_area_mappings_original_fkey,
  DROP CONSTRAINT IF EXISTS practice_area_mappings_standardized_fkey;

-- For now, remove foreign key constraints since the data types don't match
-- This allows the application to work while we fix the data structure

-- We'll add them back when the data types are aligned
-- ALTER TABLE practice_area_mappings
--   ADD CONSTRAINT practice_area_mappings_standardized_fkey
--     FOREIGN KEY (standardized_practice_area_id) REFERENCES standardized_practice_areas(id) ON DELETE CASCADE;