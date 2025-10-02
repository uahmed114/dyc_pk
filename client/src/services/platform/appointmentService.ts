import { supabase } from '@/integrations/supabase/client';
import { Appointment, CreateAppointmentRequest, AppointmentStatus, MeetingType } from '@/types/lawyer-client-platform';

export class AppointmentService {
  /**
   * Get upcoming appointments for user
   */
  static async getUpcomingAppointments(limit: number = 5): Promise<Appointment[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        cases (
          title
        )
      `)
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`)
      .gte('start_time', now)
      .in('status', ['scheduled', 'confirmed'])
      .order('start_time', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data?.map(apt => ({
      ...apt,
      meeting_type: apt.meeting_type as any,
      status: apt.status as any
    })) || [];
  }

  /**
   * Get all user appointments
   */
  static async getUserAppointments(): Promise<Appointment[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        cases (
          title
        )
      `)
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`)
      .order('start_time', { ascending: false });

    if (error) throw error;
    return data?.map(apt => ({
      ...apt,
      meeting_type: apt.meeting_type as any,
      status: apt.status as any
    })) || [];
  }

  /**
   * Create a new appointment
   */
  static async createAppointment(request: CreateAppointmentRequest): Promise<Appointment> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        case_id: request.case_id,
        client_id: user.id,
        lawyer_id: request.lawyer_id,
        title: request.title,
        description: request.description,
        start_time: request.start_time,
        end_time: request.end_time,
        location: request.location,
        meeting_type: request.meeting_type
      })
      .select()
      .single();

    if (error) throw error;
    return data ? {
      ...data,
      meeting_type: data.meeting_type as any,
      status: data.status as any
    } : null;
  }

  /**
   * Get appointment by ID
   */
  static async getAppointmentById(appointmentId: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        cases (
          title,
          status
        )
      `)
      .eq('id', appointmentId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows returned
      throw error;
    }
    return data ? {
      ...data,
      meeting_type: data.meeting_type as any,
      status: data.status as any
    } : null;
  }

  /**
   * Update appointment status
   */
  static async updateAppointmentStatus(appointmentId: string, status: AppointmentStatus): Promise<void> {
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', appointmentId);

    if (error) throw error;
  }

  /**
   * Get appointment statistics
   */
  static async getAppointmentStats(): Promise<{
    total: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    upcoming: number;
  }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('appointments')
      .select('status, start_time')
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`);

    if (error) throw error;

    const now = new Date();
    const stats = {
      total: data?.length || 0,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
      upcoming: 0
    };

    data?.forEach((appointment) => {
      if (appointment.status === 'scheduled') stats.scheduled++;
      else if (appointment.status === 'completed') stats.completed++;
      else if (appointment.status === 'cancelled') stats.cancelled++;
      
      // Count upcoming appointments (scheduled or confirmed and in the future)
      if (
        (appointment.status === 'scheduled' || appointment.status === 'confirmed') &&
        new Date(appointment.start_time) > now
      ) {
        stats.upcoming++;
      }
    });

    return stats;
  }

  /**
   * Get appointments for a specific date range
   */
  static async getAppointmentsByDateRange(startDate: string, endDate: string): Promise<Appointment[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        cases (
          title
        )
      `)
      .or(`client_id.eq.${user.id},lawyer_id.eq.${user.id}`)
      .gte('start_time', startDate)
      .lte('start_time', endDate)
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data?.map(apt => ({
      ...apt,
      meeting_type: apt.meeting_type as any,
      status: apt.status as any
    })) || [];
  }
}