/**
 * Repository interface for System Settings (Admin only)
 * Maps to backend /api/system/ endpoints
 */

import {
  OrganizationSettings,
  OrganizationSettingsUpdate,
  CommunicationSettings,
  CommunicationSettingsUpdate,
  Integration,
  IntegrationUpdate,
  IntegrationCreate,
  SystemStats,
  AuditLog
} from '../types/system';

export interface SystemSettingsRepository {
  // Organization Settings
  getOrganizationSettings(): Promise<OrganizationSettings>;
  updateOrganizationSettings(updates: OrganizationSettingsUpdate): Promise<OrganizationSettings>;

  // Communication Settings
  getCommunicationSettings(): Promise<CommunicationSettings>;
  createCommunicationSettings(): Promise<CommunicationSettings>;
  updateCommunicationSettings(updates: CommunicationSettingsUpdate): Promise<CommunicationSettings>;

  // Integrations
  listIntegrations(filters?: { type?: string; enabled?: boolean }): Promise<Integration[]>;
  getIntegration(integrationId: string): Promise<Integration>;
  createIntegration(data: IntegrationCreate): Promise<Integration>;
  updateIntegration(integrationId: string, updates: IntegrationUpdate): Promise<Integration>;
  deleteIntegration(integrationId: string): Promise<void>;

  // Audit Logs (read-only)
  listAuditLogs(filters?: {
    table?: string;
    action?: string;
    user_id?: string;
    limit?: number;
  }): Promise<AuditLog[]>;
  getAuditLogsByUser(userId: string, limit?: number): Promise<AuditLog[]>;
  getAuditLogsByResource(tableName: string, resourceId: string, limit?: number): Promise<AuditLog[]>;

  // System Stats
  getSystemStats(): Promise<SystemStats>;
}
