import { supabase } from '@/integrations/supabase/client';
import { Case, CreateCaseRequest, CaseStatus } from '@/types/lawyer-client-platform';

export class CaseService {
  /**
   * Get user cases (for clients)
   */
  static async getUserCases(): Promise<Case[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .eq('client_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(c => ({
      ...c,  
      status: c.status as any,
      priority: c.priority as any
    })) || [];
  }

  /**
   * Get lawyer cases (for lawyers)
   */
  static async getLawyerCases(): Promise<Case[]> {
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
   * Create a new case
   */
  static async createCase(request: CreateCaseRequest): Promise<Case> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .insert({
        client_id: user.id,
        lawyer_id: request.lawyer_id,
        title: request.title,
        description: request.description,
        case_type: request.case_type,
        status: 'open'
      })
      .select()
      .single();

    if (error) throw error;
    return data ? {
      ...data,
      status: data.status as any,
      priority: data.priority as any
    } : null;
  }

  /**
   * Get case by ID
   */
  static async getCaseById(caseId: string): Promise<Case | null> {
    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .eq('id', caseId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows returned
      throw error;
    }
    return data ? {
      ...data,
      status: data.status as any,
      priority: data.priority as any  
    } : null;
  }

  /**
   * Update case status
   */
  static async updateCaseStatus(caseId: string, status: CaseStatus): Promise<void> {
    const { error } = await supabase
      .from('cases')
      .update({ status })
      .eq('id', caseId);

    if (error) throw error;
  }

  /**
   * Get cases by status
   */
  static async getCasesByStatus(status: CaseStatus): Promise<Case[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .select('*')
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`)
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data?.map(c => ({
      ...c,
      status: c.status as any,
      priority: c.priority as any
    })) || [];
  }

  /**
   * Get case statistics for current user
   */
  static async getCaseStats(): Promise<{
    total: number;
    open: number;
    in_progress: number;
    closed: number;
  }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('cases')
      .select('status')
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`);

    if (error) throw error;

    const stats = {
      total: data?.length || 0,
      open: 0,
      in_progress: 0,
      closed: 0
    };

    data?.forEach((caseItem) => {
      if (caseItem.status === 'open') stats.open++;
      else if (caseItem.status === 'in_progress') stats.in_progress++;
      else if (caseItem.status === 'closed') stats.closed++;
    });

    return stats;
  }
}