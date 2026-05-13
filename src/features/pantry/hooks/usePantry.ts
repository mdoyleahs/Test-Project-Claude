import { useState, useEffect } from 'react';
import { PantryService, PantryRegistration, PantryMetrics } from '../types';
import { pantryService } from '@/services/pantryService';

interface UsePantryServicesReturn {
  services: PantryService[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePantryServices = (): UsePantryServicesReturn => {
  const [services, setServices] = useState<PantryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await pantryService.getPantryServices();
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch pantry services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  return {
    services,
    loading,
    error,
    refetch: fetchServices
  };
};

interface UsePantryServiceReturn {
  service: PantryService | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePantryService = (id: string): UsePantryServiceReturn => {
  const [service, setService] = useState<PantryService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchService = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await pantryService.getPantryServiceById(id);
      setService(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch pantry service');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchService();
    }
  }, [id]);

  return {
    service,
    loading,
    error,
    refetch: fetchService
  };
};

interface UseUserPantryDataReturn {
  registrations: PantryRegistration[];
  metrics: PantryMetrics | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  bookAppointment: (registration: Omit<PantryRegistration, 'id' | 'registeredDate' | 'status'>) => Promise<boolean>;
  cancelAppointment: (registrationId: string) => Promise<boolean>;
  rescheduleAppointment: (registrationId: string, newDate: string, newTimeSlotId: string) => Promise<boolean>;
}

export const useUserPantryData = (userId: string): UseUserPantryDataReturn => {
  const [registrations, setRegistrations] = useState<PantryRegistration[]>([]);
  const [metrics, setMetrics] = useState<PantryMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [registrationsData, metricsData] = await Promise.all([
        pantryService.getUserPantryRegistrations(userId),
        pantryService.getUserPantryMetrics(userId)
      ]);
      
      setRegistrations(registrationsData);
      setMetrics(metricsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch pantry data');
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async (registration: Omit<PantryRegistration, 'id' | 'registeredDate' | 'status'>): Promise<boolean> => {
    try {
      await pantryService.bookPantryAppointment(registration);
      await fetchData(); // Refresh data
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to book appointment');
      return false;
    }
  };

  const cancelAppointment = async (registrationId: string): Promise<boolean> => {
    try {
      await pantryService.cancelPantryAppointment(registrationId);
      await fetchData(); // Refresh data
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel appointment');
      return false;
    }
  };

  const rescheduleAppointment = async (registrationId: string, newDate: string, newTimeSlotId: string): Promise<boolean> => {
    try {
      await pantryService.reschedulePantryAppointment(registrationId, newDate, newTimeSlotId);
      await fetchData(); // Refresh data
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reschedule appointment');
      return false;
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  return {
    registrations,
    metrics,
    loading,
    error,
    refetch: fetchData,
    bookAppointment,
    cancelAppointment,
    rescheduleAppointment
  };
};