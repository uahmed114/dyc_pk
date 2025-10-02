-- Add error_details column to state_upload_tracking for detailed error logging
ALTER TABLE public.state_upload_tracking 
ADD COLUMN error_details jsonb DEFAULT '[]'::jsonb;

-- Add comment to explain the column purpose
COMMENT ON COLUMN public.state_upload_tracking.error_details IS 'Detailed error information including validation failures, sample failed records, and categorized error types';