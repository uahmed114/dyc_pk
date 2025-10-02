-- Create enhanced profiles table for additional user information
CREATE TABLE public.profiles (
  id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  user_type TEXT CHECK (user_type IN ('client', 'lawyer')) NOT NULL DEFAULT 'client',
  phone TEXT,
  bio TEXT,
  years_experience INTEGER,
  bar_number TEXT,
  license_state TEXT,
  office_address TEXT,
  office_city TEXT,
  office_state TEXT,
  office_zip TEXT,
  education TEXT[],
  certifications TEXT[],
  languages TEXT[],
  profile_image_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_status TEXT CHECK (verification_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cases table
CREATE TABLE public.cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  lawyer_id UUID REFERENCES auth.users ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  case_type TEXT,
  status TEXT CHECK (status IN ('open', 'in_progress', 'closed', 'cancelled')) DEFAULT 'open',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  estimated_hours INTEGER,
  hourly_rate DECIMAL(10,2),
  case_fee DECIMAL(10,2),
  retainer_amount DECIMAL(10,2),
  case_notes TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create conversations table
CREATE TABLE public.conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases ON DELETE CASCADE,
  participant_1 UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  participant_2 UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  last_message_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  message_text TEXT,
  message_type TEXT CHECK (message_type IN ('text', 'file', 'image', 'video')) DEFAULT 'text',
  file_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  is_read BOOLEAN DEFAULT FALSE,
  is_edited BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID REFERENCES public.cases ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  meeting_type TEXT CHECK (meeting_type IN ('in_person', 'video', 'phone')) DEFAULT 'video',
  video_room_id TEXT,
  status TEXT CHECK (status IN ('scheduled', 'confirmed', 'cancelled', 'completed', 'no_show')) DEFAULT 'scheduled',
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payments table
CREATE TABLE public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID REFERENCES public.cases ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_type TEXT CHECK (payment_type IN ('retainer', 'hourly', 'case_fee', 'consultation')) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')) DEFAULT 'pending',
  stripe_payment_intent_id TEXT,
  stripe_invoice_id TEXT,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE public.invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID REFERENCES public.cases ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  invoice_number TEXT UNIQUE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')) DEFAULT 'draft',
  due_date TIMESTAMP WITH TIME ZONE,
  sent_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create documents table
CREATE TABLE public.documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID REFERENCES public.cases ON DELETE SET NULL,
  uploaded_by UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  document_type TEXT,
  access_level TEXT CHECK (access_level IN ('case', 'lawyer_only', 'client_only')) DEFAULT 'case',
  version INTEGER DEFAULT 1,
  is_confidential BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create video_sessions table
CREATE TABLE public.video_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID REFERENCES public.appointments ON DELETE SET NULL,
  case_id UUID REFERENCES public.cases ON DELETE SET NULL,
  host_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  room_id TEXT UNIQUE NOT NULL,
  session_token TEXT,
  status TEXT CHECK (status IN ('scheduled', 'active', 'ended', 'cancelled')) DEFAULT 'scheduled',
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  recording_url TEXT,
  recording_consent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('message', 'appointment', 'payment', 'case_update', 'system')) NOT NULL,
  related_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create lawyer_availability table
CREATE TABLE public.lawyer_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create lawyer_rates table
CREATE TABLE public.lawyer_rates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  practice_area TEXT,
  hourly_rate DECIMAL(10,2),
  consultation_fee DECIMAL(10,2),
  case_minimum DECIMAL(10,2),
  retainer_amount DECIMAL(10,2),
  accepts_payment_plans BOOLEAN DEFAULT FALSE,
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ads table for ad management
CREATE TABLE public.ads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  ad_type TEXT NOT NULL,
  position TEXT NOT NULL,
  ad_code TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  pages TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create blog_posts table
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  featured_image TEXT,
  author_id UUID REFERENCES auth.users ON DELETE SET NULL,
  published BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON public.cases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON public.messages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_video_sessions_updated_at BEFORE UPDATE ON public.video_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_lawyer_rates_updated_at BEFORE UPDATE ON public.lawyer_rates FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ads_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, user_type)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    COALESCE(NEW.raw_user_meta_data ->> 'user_type', 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create security definer function for user role checking
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
  SELECT user_type FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for cases
CREATE POLICY "Users can view cases they're involved in" ON public.cases FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);
CREATE POLICY "Clients can create cases" ON public.cases FOR INSERT WITH CHECK (auth.uid() = client_id);
CREATE POLICY "Case participants can update cases" ON public.cases FOR UPDATE USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);

-- RLS Policies for conversations
CREATE POLICY "Users can view their conversations" ON public.conversations FOR SELECT USING (
  auth.uid() = participant_1 OR auth.uid() = participant_2
);
CREATE POLICY "Case participants can create conversations" ON public.conversations FOR INSERT WITH CHECK (
  auth.uid() = participant_1 OR auth.uid() = participant_2
);

-- RLS Policies for messages
CREATE POLICY "Users can view messages in their conversations" ON public.messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE id = conversation_id 
    AND (participant_1 = auth.uid() OR participant_2 = auth.uid())
  )
);
CREATE POLICY "Users can send messages in their conversations" ON public.messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE id = conversation_id 
    AND (participant_1 = auth.uid() OR participant_2 = auth.uid())
  )
);
CREATE POLICY "Users can update their own messages" ON public.messages FOR UPDATE USING (auth.uid() = sender_id);

-- RLS Policies for appointments
CREATE POLICY "Users can view their appointments" ON public.appointments FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);
CREATE POLICY "Users can create appointments" ON public.appointments FOR INSERT WITH CHECK (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);
CREATE POLICY "Appointment participants can update appointments" ON public.appointments FOR UPDATE USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);

-- RLS Policies for payments
CREATE POLICY "Users can view their payments" ON public.payments FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);
CREATE POLICY "Clients can create payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = client_id);

-- RLS Policies for invoices
CREATE POLICY "Users can view their invoices" ON public.invoices FOR SELECT USING (
  auth.uid() = client_id OR auth.uid() = lawyer_id
);
CREATE POLICY "Lawyers can create invoices" ON public.invoices FOR INSERT WITH CHECK (auth.uid() = lawyer_id);
CREATE POLICY "Lawyers can update their invoices" ON public.invoices FOR UPDATE USING (auth.uid() = lawyer_id);

-- RLS Policies for documents
CREATE POLICY "Users can view case documents based on access level" ON public.documents FOR SELECT USING (
  CASE 
    WHEN access_level = 'case' THEN EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = case_id 
      AND (client_id = auth.uid() OR lawyer_id = auth.uid())
    )
    WHEN access_level = 'lawyer_only' THEN EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = case_id 
      AND lawyer_id = auth.uid()
    )
    WHEN access_level = 'client_only' THEN EXISTS (
      SELECT 1 FROM public.cases 
      WHERE id = case_id 
      AND client_id = auth.uid()
    )
    ELSE false
  END
);
CREATE POLICY "Users can upload documents to their cases" ON public.documents FOR INSERT WITH CHECK (
  auth.uid() = uploaded_by AND EXISTS (
    SELECT 1 FROM public.cases 
    WHERE id = case_id 
    AND (client_id = auth.uid() OR lawyer_id = auth.uid())
  )
);

-- RLS Policies for video sessions
CREATE POLICY "Users can view their video sessions" ON public.video_sessions FOR SELECT USING (
  auth.uid() = host_id OR EXISTS (
    SELECT 1 FROM public.appointments 
    WHERE id = appointment_id 
    AND (client_id = auth.uid() OR lawyer_id = auth.uid())
  )
);
CREATE POLICY "Users can create video sessions" ON public.video_sessions FOR INSERT WITH CHECK (auth.uid() = host_id);

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for lawyer availability
CREATE POLICY "Everyone can view lawyer availability" ON public.lawyer_availability FOR SELECT USING (true);
CREATE POLICY "Lawyers can manage their availability" ON public.lawyer_availability FOR ALL USING (auth.uid() = lawyer_id);

-- RLS Policies for lawyer rates
CREATE POLICY "Everyone can view lawyer rates" ON public.lawyer_rates FOR SELECT USING (true);
CREATE POLICY "Lawyers can manage their rates" ON public.lawyer_rates FOR ALL USING (auth.uid() = lawyer_id);

-- RLS Policies for ads (admin only)
CREATE POLICY "Everyone can view active ads" ON public.ads FOR SELECT USING (is_active = true);
CREATE POLICY "Admin can manage ads" ON public.ads FOR ALL USING (public.get_current_user_role() = 'admin');

-- RLS Policies for blog posts
CREATE POLICY "Everyone can view published blog posts" ON public.blog_posts FOR SELECT USING (published = true);
CREATE POLICY "Admin can manage blog posts" ON public.blog_posts FOR ALL USING (public.get_current_user_role() = 'admin');