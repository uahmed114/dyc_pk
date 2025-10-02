export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      ads: {
        Row: {
          ad_code: string
          ad_type: string
          created_at: string | null
          end_date: string
          id: string
          is_active: boolean | null
          name: string
          pages: string[] | null
          position: string
          start_date: string
          updated_at: string | null
        }
        Insert: {
          ad_code: string
          ad_type: string
          created_at?: string | null
          end_date: string
          id?: string
          is_active?: boolean | null
          name: string
          pages?: string[] | null
          position: string
          start_date: string
          updated_at?: string | null
        }
        Update: {
          ad_code?: string
          ad_type?: string
          created_at?: string | null
          end_date?: string
          id?: string
          is_active?: boolean | null
          name?: string
          pages?: string[] | null
          position?: string
          start_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      appointments: {
        Row: {
          case_id: string | null
          client_id: string
          created_at: string | null
          description: string | null
          end_time: string
          id: string
          lawyer_id: string
          location: string | null
          meeting_type: string | null
          notes: string | null
          reminder_sent: boolean | null
          start_time: string
          status: string | null
          title: string
          updated_at: string | null
          video_room_id: string | null
        }
        Insert: {
          case_id?: string | null
          client_id: string
          created_at?: string | null
          description?: string | null
          end_time: string
          id?: string
          lawyer_id: string
          location?: string | null
          meeting_type?: string | null
          notes?: string | null
          reminder_sent?: boolean | null
          start_time: string
          status?: string | null
          title: string
          updated_at?: string | null
          video_room_id?: string | null
        }
        Update: {
          case_id?: string | null
          client_id?: string
          created_at?: string | null
          description?: string | null
          end_time?: string
          id?: string
          lawyer_id?: string
          location?: string | null
          meeting_type?: string | null
          notes?: string | null
          reminder_sent?: boolean | null
          start_time?: string
          status?: string | null
          title?: string
          updated_at?: string | null
          video_room_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          content: string
          created_at: string | null
          display_order: number | null
          excerpt: string | null
          featured_image: string | null
          id: string
          published: boolean | null
          slug: string
          title: string
          updated_at: string | null
        }
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string | null
          display_order?: number | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean | null
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string | null
          display_order?: number | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean | null
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cases: {
        Row: {
          case_fee: number | null
          case_notes: string | null
          case_type: string | null
          client_address: string | null
          client_city: string | null
          client_email: string | null
          client_first_name: string | null
          client_id: string
          client_last_name: string | null
          client_phone: string | null
          client_state: string | null
          client_zip: string | null
          conflict_check_completed: boolean | null
          created_at: string | null
          description: string | null
          due_date: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          estimated_hours: number | null
          hourly_rate: number | null
          id: string
          initial_notes: string | null
          lawyer_id: string | null
          preferred_communication: string | null
          priority: string | null
          referral_source: string | null
          retainer_amount: number | null
          status: string | null
          statute_limitations_date: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          case_fee?: number | null
          case_notes?: string | null
          case_type?: string | null
          client_address?: string | null
          client_city?: string | null
          client_email?: string | null
          client_first_name?: string | null
          client_id: string
          client_last_name?: string | null
          client_phone?: string | null
          client_state?: string | null
          client_zip?: string | null
          conflict_check_completed?: boolean | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          estimated_hours?: number | null
          hourly_rate?: number | null
          id?: string
          initial_notes?: string | null
          lawyer_id?: string | null
          preferred_communication?: string | null
          priority?: string | null
          referral_source?: string | null
          retainer_amount?: number | null
          status?: string | null
          statute_limitations_date?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          case_fee?: number | null
          case_notes?: string | null
          case_type?: string | null
          client_address?: string | null
          client_city?: string | null
          client_email?: string | null
          client_first_name?: string | null
          client_id?: string
          client_last_name?: string | null
          client_phone?: string | null
          client_state?: string | null
          client_zip?: string | null
          conflict_check_completed?: boolean | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          estimated_hours?: number | null
          hourly_rate?: number | null
          id?: string
          initial_notes?: string | null
          lawyer_id?: string | null
          preferred_communication?: string | null
          priority?: string | null
          referral_source?: string | null
          retainer_amount?: number | null
          status?: string | null
          statute_limitations_date?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          case_id: string
          created_at: string | null
          id: string
          last_message_at: string | null
          participant_1: string
          participant_2: string
        }
        Insert: {
          case_id: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          participant_1: string
          participant_2: string
        }
        Update: {
          case_id?: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          participant_1?: string
          participant_2?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          access_level: string | null
          case_id: string | null
          created_at: string | null
          document_type: string | null
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          is_confidential: boolean | null
          updated_at: string | null
          uploaded_by: string
          version: number | null
        }
        Insert: {
          access_level?: string | null
          case_id?: string | null
          created_at?: string | null
          document_type?: string | null
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          is_confidential?: boolean | null
          updated_at?: string | null
          uploaded_by: string
          version?: number | null
        }
        Update: {
          access_level?: string | null
          case_id?: string | null
          created_at?: string | null
          document_type?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          is_confidential?: boolean | null
          updated_at?: string | null
          uploaded_by?: string
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          case_id: string | null
          client_id: string
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          invoice_number: string
          lawyer_id: string
          paid_at: string | null
          sent_at: string | null
          status: string | null
          tax_amount: number | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          amount: number
          case_id?: string | null
          client_id: string
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_number: string
          lawyer_id: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string | null
          tax_amount?: number | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          amount?: number
          case_id?: string | null
          client_id?: string
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_number?: string
          lawyer_id?: string
          paid_at?: string | null
          sent_at?: string | null
          status?: string | null
          tax_amount?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_availability: {
        Row: {
          created_at: string | null
          day_of_week: number
          end_time: string
          id: string
          is_available: boolean | null
          lawyer_id: string
          start_time: string
        }
        Insert: {
          created_at?: string | null
          day_of_week: number
          end_time: string
          id?: string
          is_available?: boolean | null
          lawyer_id: string
          start_time: string
        }
        Update: {
          created_at?: string | null
          day_of_week?: number
          end_time?: string
          id?: string
          is_available?: boolean | null
          lawyer_id?: string
          start_time?: string
        }
        Relationships: []
      }
      lawyer_practice_areas: {
        Row: {
          created_at: string
          id: string
          lawyer_id: string
          practice_area_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lawyer_id: string
          practice_area_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lawyer_id?: string
          practice_area_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_practice_areas_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_practice_areas_practice_area_id_fkey"
            columns: ["practice_area_id"]
            isOneToOne: false
            referencedRelation: "standardized_practice_areas"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_rates: {
        Row: {
          accepts_payment_plans: boolean | null
          case_minimum: number | null
          consultation_fee: number | null
          created_at: string | null
          currency: string | null
          hourly_rate: number | null
          id: string
          lawyer_id: string
          practice_area: string | null
          retainer_amount: number | null
          updated_at: string | null
        }
        Insert: {
          accepts_payment_plans?: boolean | null
          case_minimum?: number | null
          consultation_fee?: number | null
          created_at?: string | null
          currency?: string | null
          hourly_rate?: number | null
          id?: string
          lawyer_id: string
          practice_area?: string | null
          retainer_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          accepts_payment_plans?: boolean | null
          case_minimum?: number | null
          consultation_fee?: number | null
          created_at?: string | null
          currency?: string | null
          hourly_rate?: number | null
          id?: string
          lawyer_id?: string
          practice_area?: string | null
          retainer_amount?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      lawyers: {
        Row: {
          "bar membership": string | null
          bar_council: string | null
          bar_council_details: string | null
          city: string | null
          education: string | null
          experience: string | null
          firm: string | null
          languages: string | null
          name: string | null
          name_label: string | null
          phones_1: string | null
          phones_2: string | null
          phones_3: string | null
          phones_4: string | null
          phones_5: string | null
          phones_6: string | null
          phones_7: string | null
          phones_8: string | null
          practice_areas_1: string | null
          practice_areas_10: string | null
          practice_areas_11: string | null
          practice_areas_2: string | null
          practice_areas_3: string | null
          practice_areas_4: string | null
          practice_areas_5: string | null
          practice_areas_6: string | null
          practice_areas_7: string | null
          practice_areas_8: string | null
          practice_areas_9: string | null
          practice_courts: string | null
          professional_statement: string | null
          profile_url: string | null
          snippet: string | null
          specialization: string | null
        }
        Insert: {
          "bar membership"?: string | null
          bar_council?: string | null
          bar_council_details?: string | null
          city?: string | null
          education?: string | null
          experience?: string | null
          firm?: string | null
          languages?: string | null
          name?: string | null
          name_label?: string | null
          phones_1?: string | null
          phones_2?: string | null
          phones_3?: string | null
          phones_4?: string | null
          phones_5?: string | null
          phones_6?: string | null
          phones_7?: string | null
          phones_8?: string | null
          practice_areas_1?: string | null
          practice_areas_10?: string | null
          practice_areas_11?: string | null
          practice_areas_2?: string | null
          practice_areas_3?: string | null
          practice_areas_4?: string | null
          practice_areas_5?: string | null
          practice_areas_6?: string | null
          practice_areas_7?: string | null
          practice_areas_8?: string | null
          practice_areas_9?: string | null
          practice_courts?: string | null
          professional_statement?: string | null
          profile_url?: string | null
          snippet?: string | null
          specialization?: string | null
        }
        Update: {
          "bar membership"?: string | null
          bar_council?: string | null
          bar_council_details?: string | null
          city?: string | null
          education?: string | null
          experience?: string | null
          firm?: string | null
          languages?: string | null
          name?: string | null
          name_label?: string | null
          phones_1?: string | null
          phones_2?: string | null
          phones_3?: string | null
          phones_4?: string | null
          phones_5?: string | null
          phones_6?: string | null
          phones_7?: string | null
          phones_8?: string | null
          practice_areas_1?: string | null
          practice_areas_10?: string | null
          practice_areas_11?: string | null
          practice_areas_2?: string | null
          practice_areas_3?: string | null
          practice_areas_4?: string | null
          practice_areas_5?: string | null
          practice_areas_6?: string | null
          practice_areas_7?: string | null
          practice_areas_8?: string | null
          practice_areas_9?: string | null
          practice_courts?: string | null
          professional_statement?: string | null
          profile_url?: string | null
          snippet?: string | null
          specialization?: string | null
        }
        Relationships: []
      }
      lawyers_practice_areas: {
        Row: {
          confidence_score: number | null
          created_at: string
          extraction_source: string | null
          id: string
          lawyer_name_label: string
          practice_area_id: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          extraction_source?: string | null
          id?: string
          lawyer_name_label: string
          practice_area_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          extraction_source?: string | null
          id?: string
          lawyer_name_label?: string
          practice_area_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          conversation_id: string
          created_at: string | null
          file_name: string | null
          file_size: number | null
          file_url: string | null
          id: string
          is_edited: boolean | null
          is_read: boolean | null
          message_text: string | null
          message_type: string | null
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_edited?: boolean | null
          is_read?: boolean | null
          message_text?: string | null
          message_type?: string | null
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          is_edited?: boolean | null
          is_read?: boolean | null
          message_text?: string | null
          message_type?: string | null
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          related_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          related_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          related_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          case_id: string | null
          client_id: string
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          lawyer_id: string
          paid_at: string | null
          payment_type: string
          status: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          case_id?: string | null
          client_id: string
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          lawyer_id: string
          paid_at?: string | null
          payment_type: string
          status?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          case_id?: string | null
          client_id?: string
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          lawyer_id?: string
          paid_at?: string | null
          payment_type?: string
          status?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_area_mappings: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          confidence_score: number | null
          created_at: string
          id: string
          mapping_type: string
          original_practice_area_id: string
          standardized_practice_area_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          confidence_score?: number | null
          created_at?: string
          id?: string
          mapping_type?: string
          original_practice_area_id: string
          standardized_practice_area_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          confidence_score?: number | null
          created_at?: string
          id?: string
          mapping_type?: string
          original_practice_area_id?: string
          standardized_practice_area_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_area_mappings_standardized_practice_area_id_fkey"
            columns: ["standardized_practice_area_id"]
            isOneToOne: false
            referencedRelation: "standardized_practice_areas"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_areas: {
        Row: {
          clean_practice_areas: string | null
          created_at: string | null
          description: string | null
          id: string | null
          name: string | null
          slug: string | null
        }
        Insert: {
          clean_practice_areas?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          name?: string | null
          slug?: string | null
        }
        Update: {
          clean_practice_areas?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          name?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accepts_new_clients: boolean | null
          bar_number: string | null
          bio: string | null
          certifications: string[] | null
          consultation_fee: number | null
          created_at: string | null
          education: string[] | null
          firm_name: string | null
          first_name: string | null
          hourly_rate: number | null
          id: string
          is_verified: boolean | null
          languages: string[] | null
          last_name: string | null
          license_state: string | null
          linkedin_url: string | null
          office_address: string | null
          office_city: string | null
          office_state: string | null
          office_zip: string | null
          phone: string | null
          profile_image_url: string | null
          rating: number | null
          review_count: number | null
          updated_at: string | null
          user_type: string
          verification_status: string | null
          website_url: string | null
          years_experience: number | null
        }
        Insert: {
          accepts_new_clients?: boolean | null
          bar_number?: string | null
          bio?: string | null
          certifications?: string[] | null
          consultation_fee?: number | null
          created_at?: string | null
          education?: string[] | null
          firm_name?: string | null
          first_name?: string | null
          hourly_rate?: number | null
          id: string
          is_verified?: boolean | null
          languages?: string[] | null
          last_name?: string | null
          license_state?: string | null
          linkedin_url?: string | null
          office_address?: string | null
          office_city?: string | null
          office_state?: string | null
          office_zip?: string | null
          phone?: string | null
          profile_image_url?: string | null
          rating?: number | null
          review_count?: number | null
          updated_at?: string | null
          user_type?: string
          verification_status?: string | null
          website_url?: string | null
          years_experience?: number | null
        }
        Update: {
          accepts_new_clients?: boolean | null
          bar_number?: string | null
          bio?: string | null
          certifications?: string[] | null
          consultation_fee?: number | null
          created_at?: string | null
          education?: string[] | null
          firm_name?: string | null
          first_name?: string | null
          hourly_rate?: number | null
          id?: string
          is_verified?: boolean | null
          languages?: string[] | null
          last_name?: string | null
          license_state?: string | null
          linkedin_url?: string | null
          office_address?: string | null
          office_city?: string | null
          office_state?: string | null
          office_zip?: string | null
          phone?: string | null
          profile_image_url?: string | null
          rating?: number | null
          review_count?: number | null
          updated_at?: string | null
          user_type?: string
          verification_status?: string | null
          website_url?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      standardized_practice_areas: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_sessions: {
        Row: {
          appointment_id: string | null
          case_id: string | null
          created_at: string | null
          ended_at: string | null
          host_id: string
          id: string
          recording_consent: boolean | null
          recording_url: string | null
          room_id: string
          session_token: string | null
          started_at: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          appointment_id?: string | null
          case_id?: string | null
          created_at?: string | null
          ended_at?: string | null
          host_id: string
          id?: string
          recording_consent?: boolean | null
          recording_url?: string | null
          room_id: string
          session_token?: string | null
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          case_id?: string | null
          created_at?: string | null
          ended_at?: string | null
          host_id?: string
          id?: string
          recording_consent?: boolean | null
          recording_url?: string | null
          room_id?: string
          session_token?: string | null
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_sessions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_sessions_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_admin_role: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      complete_lawyer_onboarding: {
        Args: {
          p_bar_number: string
          p_bio: string
          p_consultation_fee: number
          p_firm_name: string
          p_hourly_rate: number
          p_license_state: string
          p_office_address: string
          p_office_city: string
          p_office_state: string
          p_office_zip: string
          p_phone: string
          p_user_id: string
          p_years_experience: number
        }
        Returns: string
      }
      convert_user_to_lawyer: {
        Args: { user_email: string }
        Returns: string
      }
      create_test_lawyer: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_lawyers_with_practice_areas: {
        Args: {
          gender_filter?: string
          limit_count?: number
          location_term?: string
          max_experience?: number
          min_experience?: number
          offset_count?: number
          practice_area_ids?: string[]
          search_term?: string
          sort_by?: string
        }
        Returns: {
          bio: string
          consultation_fee: number
          firm_name: string
          first_name: string
          hourly_rate: number
          id: string
          last_name: string
          office_address: string
          office_city: string
          office_state: string
          office_zip: string
          phone: string
          practice_areas: Json
          profile_image_url: string
          rating: number
          review_count: number
          years_experience: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: {
        Args: { _user_id: string }
        Returns: boolean
      }
      search_all_lawyers: {
        Args: {
          limit_count?: number
          location_term?: string
          offset_count?: number
          practice_area_slugs?: string[]
          search_term?: string
          sort_by?: string
        }
        Returns: {
          city: string
          experience_years: number
          firm: string
          id: string
          name: string
          phones: string
          practice_areas: string
          profile_url: string
          rating: number
          snippet: string
          source_table: string
        }[]
      }
      search_lawyers_with_practice_areas: {
        Args: {
          limit_count?: number
          location_term?: string
          offset_count?: number
          practice_area_slugs?: string[]
          search_term?: string
          sort_by?: string
        }
        Returns: {
          city: string
          experience_years: number
          firm: string
          name: string
          phones: string
          practice_areas: string
          profile_url: string
          rating: number
          snippet: string
        }[]
      }
      setup_lawyer_profile_for_email: {
        Args: { first_name?: string; last_name?: string; target_email: string }
        Returns: string
      }
      sync_lawyer_to_directory: {
        Args: { lawyer_profile_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "lawyer" | "client"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "lawyer", "client"],
    },
  },
} as const
