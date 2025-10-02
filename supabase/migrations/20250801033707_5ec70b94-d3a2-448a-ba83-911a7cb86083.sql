-- Add columns to state_upload_tracking table for enhanced bulk processing
ALTER TABLE state_upload_tracking 
ADD COLUMN IF NOT EXISTS current_chunk integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_chunks integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS job_type text DEFAULT 'bulk_upload',
ADD COLUMN IF NOT EXISTS processing_rate numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS estimated_completion timestamp with time zone;