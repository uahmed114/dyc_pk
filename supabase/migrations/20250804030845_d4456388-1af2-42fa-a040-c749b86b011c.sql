-- Add missing RLS policies for remaining tables with RLS enabled

-- For addresses table - already has policies, verify they exist
-- If addresses table policies don't exist, create them
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'addresses' AND policyname = 'Allow public read access to addresses') THEN
    EXECUTE 'CREATE POLICY "Allow public read access to addresses" ON public.addresses FOR SELECT USING (true)';
  END IF;
END
$$;

-- For practice_areas table - add comprehensive policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_areas' AND policyname = 'Public can view practice areas') THEN
    EXECUTE 'CREATE POLICY "Public can view practice areas" ON public.practice_areas FOR SELECT USING (true)';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'practice_areas' AND policyname = 'Admins can manage practice areas') THEN
    EXECUTE 'CREATE POLICY "Admins can manage practice areas" ON public.practice_areas FOR ALL USING (has_role(auth.uid(), ''admin''::app_role)) WITH CHECK (has_role(auth.uid(), ''admin''::app_role))';
  END IF;
END
$$;

-- For lawyers table - add comprehensive policies  
DO $$
BEGIN
  -- Check if the lawyers table actually exists and needs policies
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lawyers') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'lawyers' AND policyname = 'Public can view lawyers') THEN
      EXECUTE 'CREATE POLICY "Public can view lawyers" ON public.lawyers FOR SELECT USING (true)';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'lawyers' AND policyname = 'Lawyers can update their own profile') THEN
      EXECUTE 'CREATE POLICY "Lawyers can update their own profile" ON public.lawyers FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id)';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'lawyers' AND policyname = 'Lawyers can insert their own profile') THEN
      EXECUTE 'CREATE POLICY "Lawyers can insert their own profile" ON public.lawyers FOR INSERT WITH CHECK (auth.uid() = id)';
    END IF;
  END IF;
END
$$;

-- For lawyer_education_details_backup4 table - disable RLS since it's a backup table
ALTER TABLE public.lawyer_education_details_backup4 DISABLE ROW LEVEL SECURITY;