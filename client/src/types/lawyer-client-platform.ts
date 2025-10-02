// Types for the Lawyer-Client Platform

export type CaseStatus = 'open' | 'in_progress' | 'closed' | 'cancelled';
export type CasePriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Case {
  id: string;
  client_id: string;
  lawyer_id: string | null;
  title: string;
  description: string | null;
  case_type: string | null;
  status: CaseStatus;
  priority: CasePriority;
  estimated_hours: number | null;
  hourly_rate: number | null;
  case_fee: number | null;
  retainer_amount: number | null;
  case_notes: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  
  // Client information fields
  client_first_name?: string | null;
  client_last_name?: string | null;
  client_email?: string | null;
  client_phone?: string | null;
  client_address?: string | null;
  client_city?: string | null;
  client_state?: string | null;
  client_zip?: string | null;
  preferred_communication?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  
  // Additional case fields
  statute_limitations_date?: string | null;
  referral_source?: string | null;
  initial_notes?: string | null;
  conflict_check_completed?: boolean | null;
}

export interface Conversation {
  id: string;
  case_id: string;
  participant_1: string;
  participant_2: string;
  last_message_at: string | null;
  created_at: string;
}

export type MessageType = 'text' | 'file' | 'image' | 'video';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_text: string | null;
  message_type: MessageType;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  is_read: boolean;
  is_edited: boolean;
  created_at: string;
  updated_at: string;
}

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export type MeetingType = 'in_person' | 'video' | 'phone';

export interface Appointment {
  id: string;
  case_id: string | null;
  client_id: string;
  lawyer_id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  location: string | null;
  meeting_type: MeetingType;
  video_room_id: string | null;
  status: AppointmentStatus;
  notes: string | null;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
}

export type PaymentType = 'retainer' | 'hourly' | 'case_fee' | 'consultation';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

export interface Payment {
  id: string;
  case_id: string | null;
  client_id: string;
  lawyer_id: string;
  amount: number;
  payment_type: PaymentType;
  status: PaymentStatus;
  stripe_payment_intent_id: string | null;
  stripe_invoice_id: string | null;
  description: string | null;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface Invoice {
  id: string;
  case_id: string | null;
  client_id: string;
  lawyer_id: string;
  invoice_number: string;
  amount: number;
  tax_amount: number;
  total_amount: number;
  description: string | null;
  status: InvoiceStatus;
  due_date: string | null;
  sent_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export type DocumentAccessLevel = 'case' | 'lawyer_only' | 'client_only';

export interface Document {
  id: string;
  case_id: string | null;
  uploaded_by: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  document_type: string | null;
  access_level: DocumentAccessLevel;
  version: number;
  is_confidential: boolean;
  created_at: string;
  updated_at: string;
}

export type VideoSessionStatus = 'scheduled' | 'active' | 'ended' | 'cancelled';

export interface VideoSession {
  id: string;
  appointment_id: string | null;
  case_id: string | null;
  host_id: string;
  room_id: string;
  session_token: string | null;
  status: VideoSessionStatus;
  started_at: string | null;
  ended_at: string | null;
  recording_url: string | null;
  recording_consent: boolean;
  created_at: string;
  updated_at: string;
}

export type NotificationType = 'message' | 'appointment' | 'payment' | 'case_update' | 'system';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  related_id: string | null;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

export interface LawyerAvailability {
  id: string;
  lawyer_id: string;
  day_of_week: number; // 0 = Sunday
  start_time: string;
  end_time: string;
  is_available: boolean;
  created_at: string;
}

export interface LawyerRates {
  id: string;
  lawyer_id: string;
  practice_area: string | null;
  hourly_rate: number | null;
  consultation_fee: number | null;
  case_minimum: number | null;
  retainer_amount: number | null;
  accepts_payment_plans: boolean;
  currency: string;
  created_at: string;
  updated_at: string;
}

// Enhanced Profile interface
export interface EnhancedProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  user_type: 'client' | 'lawyer';
  phone: string | null;
  bio: string | null;
  years_experience: number | null;
  bar_number: string | null;
  license_state: string | null;
  office_address: string | null;
  office_city: string | null;
  office_state: string | null;
  office_zip: string | null;
  education: string[] | null;
  certifications: string[] | null;
  languages: string[] | null;
  profile_image_url: string | null;
  is_verified: boolean;
  verification_status: 'pending' | 'verified' | 'rejected';
  created_at: string | null;
  updated_at: string | null;
}

// Dashboard Stats interfaces
export interface ClientDashboardStats {
  activeCases: number;
  totalSpent: number;
  upcomingAppointments: number;
  unreadMessages: number;
}

export interface LawyerDashboardStats {
  activeClients: number;
  pendingPayments: number;
  upcomingAppointments: number;
  totalEarnings: number;
  unreadMessages: number;
  casesByStatus: {
    open: number;
    in_progress: number;
    closed: number;
  };
}

// Request/Response types for API calls
export interface CreateCaseRequest {
  title: string;
  description: string;
  case_type: string;
  lawyer_id: string;
}

export interface SendMessageRequest {
  conversation_id: string;
  message_text: string;
  message_type?: MessageType;
  file_url?: string;
  file_name?: string;
  file_size?: number;
}

export interface CreateAppointmentRequest {
  case_id?: string;
  lawyer_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  meeting_type: MeetingType;
}

export interface UpdateLawyerProfileRequest {
  first_name: string;
  last_name: string;
  phone?: string;
  bio?: string;
  years_experience?: number;
  bar_number?: string;
  license_state?: string;
  office_address?: string;
  office_city?: string;
  office_state?: string;
  office_zip?: string;
  education?: string[];
  certifications?: string[];
  languages?: string[];
}

export interface LawyerSearchFilters {
  practice_area?: string;
  location?: string;
  max_hourly_rate?: number;
  min_experience?: number;
  languages?: string[];
  availability?: string; // 'available_now', 'this_week', 'flexible'
}