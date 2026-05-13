/**
 * System Settings Types - Matches Backend API Exactly
 * Backend: /backend/apps/system/
 * API Documentation: /backend/apps/system/API_DOCUMENTATION.md
 */

// Organization Settings (matches organization_settings table)
export interface OrganizationSettings {
  id: string;
  name: string;
  logo_id: string | null;
  // Logo fields (from LEFT JOIN with image_library table)
  logo_title: string | null;
  logo_blob_url: string | null;
  logo_alt_text: string | null;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  font_family: string | null;
  heading_font_family: string | null;
  timezone: string;
  date_format: string;
  time_format: string;
  currency: string;
  language: string;
  address_id: string | null;
  // Address fields (from LEFT JOIN with addresses table)
  address_street: string | null;
  address_line_2: string | null;
  address_city: string | null;
  address_state: string | null;
  address_zip: string | null;
  address_country: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  created_at: string;
  updated_at: string;
}

// Communication Settings (matches communication_settings table)
export interface CommunicationSettings {
  id: string;
  email_provider: string | null;
  email_from_address: string | null;
  email_from_name: string | null;
  email_reply_to: string | null;
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_username: string | null;
  smtp_password_encrypted: string | null;
  sms_provider: string | null;
  sms_from_number: string | null;
  sms_api_key_encrypted: string | null;
  push_notifications_enabled: boolean;
  email_notifications_enabled: boolean;
  sms_notifications_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// Integration (matches integrations table)
export interface Integration {
  id: string;
  type: string;
  name: string;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  config: Record<string, any> | null;
  last_sync: string | null;
  sync_frequency: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

// System Stats Response
export interface SystemStats {
  total_users: number;
  total_events: number;
  total_donations: number;
  active_partners: number;
  scheduled_appointments: number;
  audit_logs_24h: number;
  active_integrations: number;
}

// Audit Log (read-only)
export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  user_id: string | null;
  old_values: Record<string, any> | null;
  new_values: Record<string, any> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

// Update request types (for PATCH endpoints)
export type OrganizationSettingsUpdate = Partial<Omit<OrganizationSettings, 'id' | 'created_at' | 'updated_at'>>;
export type CommunicationSettingsUpdate = Partial<Omit<CommunicationSettings, 'id' | 'created_at' | 'updated_at'>>;
export type IntegrationUpdate = Partial<Omit<Integration, 'id' | 'type' | 'created_at' | 'updated_at'>>;

// Create request types (for POST endpoints)
export type IntegrationCreate = {
  type: string;
  name: string;
  enabled?: boolean;
  status?: 'connected' | 'disconnected' | 'error';
  config?: Record<string, any>;
  sync_frequency?: string;
};

// Settings Tab Type
export type SystemSettingsTab = 'organization' | 'communication' | 'integrations';
