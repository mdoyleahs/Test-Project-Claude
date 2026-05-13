import { PantryService, PantryRegistration, PantryMetrics } from '@/types/pantry';
import { handleServiceError } from './index';
import { getDataSource } from './config';
import { mockPantryServiceImpl } from './mockData/simpleServiceMocks';

class PantryServiceClass {
  async getPantryServices(): Promise<PantryService[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPantryServiceImpl.getPantryServices();
    }

    try {
      const { data, error } = await mockDb
        .from('services')
        .select(`
          *,
          addresses(*),
          contacts(*)
        `)
        .in('service_type', ['food', 'clothing', 'household'])
        .eq('is_active', true)
        .order('name', { ascending: true });
      
      if (error) throw error;
      
      return data?.map(this.mapToPantryService) || [];
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getPantryServiceById(id: string): Promise<PantryService | null> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPantryServiceImpl.getPantryServiceById(id);
    }

    try {
      const { data, error } = await mockDb
        .from('services')
        .select(`
          *,
          addresses(*),
          contacts(*)
        `)
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      
      return data ? this.mapToPantryService(data) : null;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getUserPantryRegistrations(userId: string): Promise<PantryRegistration[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPantryServiceImpl.getUserPantryRegistrations(userId);
    }

    try {
      const { data, error } = await mockDb
        .from('service_appointments')
        .select(`
          *,
          services(name, service_type, location)
        `)
        .eq('user_id', userId)
        .order('appointment_date', { ascending: false });
      
      if (error) throw error;
      
      return data?.map(this.mapToPantryRegistration) || [];
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async getUserPantryMetrics(userId: string): Promise<PantryMetrics> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPantryServiceImpl.getPantryMetrics(userId);
    }

    try {
      const { data, error } = await mockDb
        .from('service_appointments')
        .select(`
          *,
          services(service_type)
        `)
        .eq('user_id', userId)
        .eq('status', 'completed');
      
      if (error) throw error;
      
      const appointments = data || [];
      const totalVisits = appointments.length;
      const totalItemsReceived = appointments.reduce((sum, apt) => sum + (apt.items_received?.length || 0), 0);
      
      // Find most common service type
      const typeCount: { [key: string]: number } = {};
      appointments.forEach(apt => {
        const type = apt.services?.service_type || 'food';
        typeCount[type] = (typeCount[type] || 0) + 1;
      });
      
      const favoritePantryType = Object.keys(typeCount).reduce((a, b) => 
        typeCount[a] > typeCount[b] ? a : b, 'food');
      
      const lastVisit = appointments[0]?.appointment_date || '';
      
      // Get upcoming appointments
      const { data: upcomingData } = await mockDb
        .from('service_appointments')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'scheduled')
        .gte('appointment_date', new Date().toISOString().split('T')[0]);
      
      const upcomingAppointments = upcomingData?.length || 0;
      
      // Calculate monthly metrics (simplified)
      const thisMonth = new Date().getMonth();
      const monthlyVisits = appointments.filter(apt => 
        new Date(apt.appointment_date).getMonth() === thisMonth
      ).length;
      
      return {
        totalVisits,
        totalItemsReceived,
        favoritePantryType,
        lastVisitDate: lastVisit,
        upcomingAppointments,
        householdBenefit: {
          monthlyValue: monthlyVisits * 75, // Estimated value per visit
          itemsThisMonth: monthlyVisits * 15, // Estimated items per visit
          frequencyThisYear: appointments.filter(apt => 
            new Date(apt.appointment_date).getFullYear() === new Date().getFullYear()
          ).length
        }
      };
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async bookPantryAppointment(registration: Omit<PantryRegistration, 'id' | 'registeredDate' | 'status'>): Promise<PantryRegistration> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPantryServiceImpl.registerForPantryService(registration);
    }

    try {
      const { data, error } = await mockDb
        .from('service_appointments')
        .insert({
          user_id: registration.userId,
          service_id: registration.serviceId,
          appointment_date: registration.appointmentDate,
          time_slot_id: registration.timeSlotId,
          household_size: registration.householdSize,
          special_requests: registration.specialRequests,
          notes: registration.notes,
          status: 'scheduled'
        })
        .select(`
          *,
          services(name, service_type, location)
        `)
        .single();
      
      if (error) throw error;
      
      return this.mapToPantryRegistration(data);
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async cancelPantryAppointment(registrationId: string): Promise<boolean> {
    try {
      const { data, error } = await mockDb
        .from('service_appointments')
        .update({ status: 'cancelled' })
        .eq('id', registrationId)
        .select()
        .single();
      
      if (error) throw error;
      
      return !!data;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }

  async reschedulePantryAppointment(
    registrationId: string, 
    newDate: string, 
    newTimeSlotId: string
  ): Promise<boolean> {
    try {
      const { data, error } = await mockDb
        .from('service_appointments')
        .update({
          appointment_date: newDate,
          time_slot_id: newTimeSlotId,
          updated_at: new Date().toISOString()
        })
        .eq('id', registrationId)
        .select()
        .single();
      
      if (error) throw error;
      
      return !!data;
    } catch (error) {
      throw new Error(handleServiceError(error));
    }
  }
  
  // Helper methods to map database records to TypeScript interfaces
  private mapToPantryService(data: any): PantryService {
    return {
      id: data.id,
      name: data.name,
      type: data.service_type,
      description: data.description,
      location: data.location || data.addresses?.name || '',
      address: data.addresses ? 
        `${data.addresses.street}, ${data.addresses.city}, ${data.addresses.state} ${data.addresses.zip}` : 
        data.location || '',
      availableDays: data.available_days || [],
      timeSlots: data.time_slots || [],
      requirements: data.requirements || [],
      maxParticipantsPerSlot: data.max_participants_per_slot || 10,
      isActive: data.is_active,
      contactPerson: data.contacts?.name || data.contact_person || '',
      contactPhone: data.contacts?.phone || data.contact_phone || ''
    };
  }
  
  private mapToPantryRegistration(data: any): PantryRegistration {
    return {
      id: data.id,
      userId: data.user_id,
      serviceId: data.service_id,
      appointmentDate: data.appointment_date,
      timeSlotId: data.time_slot_id,
      status: data.status,
      registeredDate: data.created_at?.split('T')[0] || '',
      householdSize: data.household_size || 1,
      specialRequests: data.special_requests,
      notes: data.notes,
      itemsReceived: data.items_received || [],
      checkInTime: data.check_in_time,
      checkOutTime: data.check_out_time
    };
  }
}

export const pantryService = new PantryServiceClass();