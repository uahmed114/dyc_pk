-- Create state upload tracking table
CREATE TABLE public.state_upload_tracking (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  state_code text NOT NULL,
  total_records integer NOT NULL DEFAULT 0,
  processed_records integer NOT NULL DEFAULT 0,
  successful_inserts integer NOT NULL DEFAULT 0,
  duplicate_merges integer NOT NULL DEFAULT 0,
  errors integer NOT NULL DEFAULT 0,
  practice_areas_mapped integer NOT NULL DEFAULT 0,
  practice_areas_created integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.state_upload_tracking ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Admins can manage state upload tracking" 
ON public.state_upload_tracking 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create index for better performance
CREATE INDEX idx_state_upload_tracking_state_code ON public.state_upload_tracking(state_code);
CREATE INDEX idx_state_upload_tracking_status ON public.state_upload_tracking(status);

-- Create trigger for updating updated_at
CREATE TRIGGER update_state_upload_tracking_updated_at
BEFORE UPDATE ON public.state_upload_tracking
FOR EACH ROW
EXECUTE FUNCTION public.update_lawyers_v2_updated_at();