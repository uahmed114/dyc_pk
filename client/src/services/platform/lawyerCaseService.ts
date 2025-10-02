import { supabase } from '@/integrations/supabase/client';
import type { Case } from '@/types/lawyer-client-platform';

export interface LawyerCaseData {
  // Client Information
  client_first_name: string;
  client_last_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  client_city: string;
  client_state: string;
  client_zip: string;
  preferred_communication: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  
  // Case Details
  title: string;
  description: string;
  case_type: string;
  priority: string;
  due_date?: Date;
  statute_limitations_date?: Date;
  
  // Financial Information
  hourly_rate?: number;
  estimated_hours?: number;
  case_fee?: number;
  retainer_amount?: number;
  
  // Additional Information
  referral_source?: string;
  initial_notes?: string;
  conflict_check_completed: boolean;
}

export class LawyerCaseService {
  /**
   * Create a new case with complete client and case information (for lawyers)
   */
  static async createLawyerCase(caseData: LawyerCaseData): Promise<Case> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Check if user has lawyer permissions
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single();

    if (!profile || profile.user_type !== 'lawyer') {
      throw new Error('Only lawyers can create cases');
    }

    // Create the case with all the provided information
    const { data, error } = await supabase
      .from('cases')
      .insert({
        lawyer_id: user.id,
        client_id: user.id, // Temporary - will be updated when client signs up
        title: caseData.title,
        description: caseData.description,
        case_type: caseData.case_type,
        priority: caseData.priority,
        status: 'open',
        due_date: caseData.due_date?.toISOString(),
        hourly_rate: caseData.hourly_rate,
        estimated_hours: caseData.estimated_hours,
        case_fee: caseData.case_fee,
        retainer_amount: caseData.retainer_amount,
        
        // Client information
        client_first_name: caseData.client_first_name,
        client_last_name: caseData.client_last_name,
        client_email: caseData.client_email,
        client_phone: caseData.client_phone,
        client_address: caseData.client_address,
        client_city: caseData.client_city,
        client_state: caseData.client_state,
        client_zip: caseData.client_zip,
        preferred_communication: caseData.preferred_communication,
        emergency_contact_name: caseData.emergency_contact_name,
        emergency_contact_phone: caseData.emergency_contact_phone,
        
        // Additional case information
        statute_limitations_date: caseData.statute_limitations_date?.toISOString().split('T')[0],
        referral_source: caseData.referral_source,
        initial_notes: caseData.initial_notes,
        conflict_check_completed: caseData.conflict_check_completed,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating lawyer case:', error);
      throw error;
    }

    return {
      ...data,
      status: data.status as any,
      priority: data.priority as any
    };
  }

  /**
   * Get cases created by the current lawyer
   */
  static async getLawyerCreatedCases(): Promise<Case[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .eq('lawyer_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(c => ({
      ...c,
      status: c.status as any,
      priority: c.priority as any
    })) || [];
  }

  /**
   * Update case information
   */
  static async updateCase(caseId: string, updates: Partial<LawyerCaseData>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('cases')
      .update({
        ...updates,
        due_date: updates.due_date?.toISOString(),
        statute_limitations_date: updates.statute_limitations_date?.toISOString().split('T')[0],
        updated_at: new Date().toISOString()
      })
      .eq('id', caseId)
      .eq('lawyer_id', user.id); // Ensure only the lawyer can update their cases

    if (error) throw error;
  }

  /**
   * Get detailed case information including client data
   */
  static async getCaseWithClientInfo(caseId: string): Promise<Case | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .eq('id', caseId)
      .eq('lawyer_id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data ? {
      ...data,
      status: data.status as any,
      priority: data.priority as any
    } : null;
  }
}