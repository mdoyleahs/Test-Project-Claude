/**
 * Django API implementation for System Settings Repository
 * Backend: /backend/apps/system/
 * Endpoints: /api/system/*
 */

import { SystemSettingsRepository } from './system.repo.interface';
import {
  OrganizationSettings,
  OrganizationSettingsUpdate,
  CommunicationSettings,
  CommunicationSettingsUpdate,
  Integration,
  IntegrationUpdate,
  SystemStats,
  AuditLog
} from '../types/system';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoSystemSettingsRepository implements SystemSettingsRepository {
  private apiUrl = apiUrl;
  private baseUrl = `${apiUrl}/api/system`;

  // Organization Settings
  async getOrganizationSettings(): Promise<OrganizationSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/settings/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch organization settings: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching organization settings:', error);
      throw error;
    }
  }

  async updateOrganizationSettings(updates: OrganizationSettingsUpdate): Promise<OrganizationSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/settings/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to update organization settings: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating organization settings:', error);
      throw error;
    }
  }

  // Communication Settings
  async getCommunicationSettings(): Promise<CommunicationSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/communication/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Return default empty settings if not found
          throw new Error('Communication settings not found. Please contact system administrator.');
        }
        throw new Error(`Failed to fetch communication settings: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching communication settings:', error);
      throw error;
    }
  }

  async createCommunicationSettings(): Promise<CommunicationSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/communication/create/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to create communication settings: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating communication settings:', error);
      throw error;
    }
  }

  async updateCommunicationSettings(updates: CommunicationSettingsUpdate): Promise<CommunicationSettings> {
    try {
      const response = await fetch(`${this.baseUrl}/communication/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to update communication settings: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating communication settings:', error);
      throw error;
    }
  }

  // Integrations
  async listIntegrations(filters?: { type?: string; enabled?: boolean }): Promise<Integration[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.enabled !== undefined) params.append('enabled', filters.enabled.toString());

      const url = `${this.baseUrl}/integrations/${params.toString() ? `?${params.toString()}` : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch integrations: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching integrations:', error);
      throw error;
    }
  }

  async getIntegration(integrationId: string): Promise<Integration> {
    try {
      const response = await fetch(`${this.baseUrl}/integrations/${integrationId}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch integration: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching integration:', error);
      throw error;
    }
  }

  async createIntegration(data: IntegrationCreate): Promise<Integration> {
    try {
      const response = await fetch(`${this.baseUrl}/integrations/create/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to create integration: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating integration:', error);
      throw error;
    }
  }

  async updateIntegration(integrationId: string, updates: IntegrationUpdate): Promise<Integration> {
    try {
      const response = await fetch(`${this.baseUrl}/integrations/${integrationId}/update/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to update integration: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating integration:', error);
      throw error;
    }
  }

  async deleteIntegration(integrationId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/integrations/${integrationId}/delete/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
          errorData.detail ||
          `Failed to delete integration: ${response.statusText}`
        );
      }
    } catch (error) {
      console.error('Error deleting integration:', error);
      throw error;
    }
  }

  // Audit Logs (read-only)
  async listAuditLogs(filters?: {
    table?: string;
    action?: string;
    user_id?: string;
    limit?: number;
  }): Promise<AuditLog[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.table) params.append('table', filters.table);
      if (filters?.action) params.append('action', filters.action);
      if (filters?.user_id) params.append('user_id', filters.user_id);
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const url = `${this.baseUrl}/audit-logs/${params.toString() ? `?${params.toString()}` : ''}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch audit logs: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw error;
    }
  }

  async getAuditLogsByUser(userId: string, limit: number = 100): Promise<AuditLog[]> {
    try {
      const params = new URLSearchParams();
      params.append('limit', limit.toString());

      const response = await fetch(`${this.baseUrl}/audit-logs/user/${userId}/?${params.toString()}`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch audit logs by user: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching audit logs by user:', error);
      throw error;
    }
  }

  async getAuditLogsByResource(tableName: string, resourceId: string, limit: number = 100): Promise<AuditLog[]> {
    try {
      const params = new URLSearchParams();
      params.append('limit', limit.toString());

      const response = await fetch(
        `${this.baseUrl}/audit-logs/resource/${tableName}/${resourceId}/?${params.toString()}`,
        {
          method: 'GET',
          headers: await getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch audit logs by resource: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching audit logs by resource:', error);
      throw error;
    }
  }

  // System Stats
  async getSystemStats(): Promise<SystemStats> {
    try {
      const response = await fetch(`${this.baseUrl}/stats/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch system stats: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching system stats:', error);
      throw error;
    }
  }
}

export const djangoSystemSettingsRepository = new DjangoSystemSettingsRepository();
