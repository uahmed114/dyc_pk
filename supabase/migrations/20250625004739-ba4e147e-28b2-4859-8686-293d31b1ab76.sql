
-- Create user usage tracking table for freemium limits
CREATE TABLE public.user_usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL, -- Format: YYYY-MM
  lawyer_views_used INTEGER NOT NULL DEFAULT 0,
  searches_used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Unique constraint to ensure one record per user per month
  UNIQUE(user_id, month)
);

-- Enable Row Level Security
ALTER TABLE public.user_usage_tracking ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own usage
CREATE POLICY "Users can view own usage" ON public.user_usage_tracking
FOR SELECT
USING (user_id = auth.uid());

-- Create policy for users to update their own usage
CREATE POLICY "Users can update own usage" ON public.user_usage_tracking
FOR ALL
USING (user_id = auth.uid());

-- Create index for performance
CREATE INDEX idx_user_usage_tracking_user_month ON public.user_usage_tracking(user_id, month);

-- Create trigger to update the updated_at column
CREATE OR REPLACE FUNCTION update_usage_tracking_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_usage_tracking_updated_at
    BEFORE UPDATE ON public.user_usage_tracking
    FOR EACH ROW
    EXECUTE FUNCTION update_usage_tracking_updated_at();
