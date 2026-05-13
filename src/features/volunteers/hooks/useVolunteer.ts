import { useState, useEffect } from 'react';
import {
  VolunteerOpportunity,
  VolunteerGroup,
  VolunteerGroupMember,
  VolunteerRegistration,
  VolunteerHistory,
  VolunteerMetrics
} from '../types';
import { volunteerOpportunityRepository as volunteerRepository } from '../data/repo.current';
import { PaginationOptions } from '../types';

interface UseVolunteerOpportunitiesReturn {
  opportunities: VolunteerOpportunity[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  refetch: () => Promise<void>;
}

export const useVolunteerOpportunities = (options?: PaginationOptions): UseVolunteerOpportunitiesReturn => {
  const [opportunities, setOpportunities] = useState<VolunteerOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(options?.page || 1);
  const [totalPages, setTotalPages] = useState(0);

  const fetchOpportunities = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await volunteerRepository.getOpportunities(options);
      setOpportunities(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch volunteer opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [options?.page, options?.limit]);

  return {
    opportunities,
    loading,
    error,
    total,
    page,
    totalPages,
    refetch: fetchOpportunities
  };
};

interface UseVolunteerOpportunityReturn {
  opportunity: VolunteerOpportunity | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useVolunteerOpportunity = (id: string): UseVolunteerOpportunityReturn => {
  const [opportunity, setOpportunity] = useState<VolunteerOpportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOpportunity = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await volunteerRepository.getOpportunityById(id);
      setOpportunity(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch volunteer opportunity');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOpportunity();
    }
  }, [id]);

  return {
    opportunity,
    loading,
    error,
    refetch: fetchOpportunity
  };
};

interface UseUserVolunteerDataReturn {
  registrations: VolunteerRegistration[];
  history: VolunteerHistory[];
  metrics: VolunteerMetrics | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  registerForOpportunity: (registration: Omit<VolunteerRegistration, 'id' | 'registeredDate' | 'status'>) => Promise<boolean>;
}

export const useUserVolunteerData = (userId: string): UseUserVolunteerDataReturn => {
  const [registrations, setRegistrations] = useState<VolunteerRegistration[]>([]);
  const [history, setHistory] = useState<VolunteerHistory[]>([]);
  const [metrics, setMetrics] = useState<VolunteerMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [registrationsData, historyData, metricsData] = await Promise.all([
        volunteerRepository.getUserRegistrations(userId),
        volunteerRepository.getUserHistory(userId),
        volunteerRepository.getUserMetrics(userId)
      ]);
      
      setRegistrations(registrationsData);
      setHistory(historyData);
      setMetrics(metricsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch volunteer data');
    } finally {
      setLoading(false);
    }
  };

  const registerForOpportunity = async (registration: Omit<VolunteerRegistration, 'id' | 'registeredDate' | 'status'>): Promise<boolean> => {
    try {
      await volunteerRepository.registerForOpportunity(registration);
      await fetchData(); // Refresh data
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register for opportunity');
      return false;
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  return {
    registrations,
    history,
    metrics,
    loading,
    error,
    refetch: fetchData,
    registerForOpportunity
  };
};

interface UseVolunteerGroupsReturn {
  groups: VolunteerGroup[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createGroup: (group: Omit<VolunteerGroup, 'id' | 'createdDate' | 'totalMembers' | 'totalHours'>) => Promise<boolean>;
}

export const useVolunteerGroups = (userId?: string): UseVolunteerGroupsReturn => {
  const [groups, setGroups] = useState<VolunteerGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await volunteerRepository.getGroups(userId);
      setGroups(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch volunteer groups');
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (group: Omit<VolunteerGroup, 'id' | 'createdDate' | 'totalMembers' | 'totalHours'>): Promise<boolean> => {
    try {
      await volunteerRepository.createGroup(group);
      await fetchGroups(); // Refresh data
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create volunteer group');
      return false;
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [userId]);

  return {
    groups,
    loading,
    error,
    refetch: fetchGroups,
    createGroup
  };
};

interface UseVolunteerGroupMembersReturn {
  members: VolunteerGroupMember[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useVolunteerGroupMembers = (groupId: string): UseVolunteerGroupMembersReturn => {
  const [members, setMembers] = useState<VolunteerGroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = async () => {
    if (!groupId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await volunteerRepository.getGroupMembers(groupId);
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch group members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [groupId]);

  return {
    members,
    loading,
    error,
    refetch: fetchMembers
  };
};