import { WaiverRepository } from './repo.interface';
import {
  WaiverTemplate,
  WaiverSubmission,
  CreateWaiverTemplateDTO,
  UpdateWaiverTemplateDTO,
  SubmitWaiverDTO,
  WaiverFilters
} from '../types';
import { getAuthHeaders, apiUrl } from '@/shared/utils/apiConfig';

class DjangoWaiverRepository implements WaiverRepository {
  private apiUrl = apiUrl;

  async getTemplates(): Promise<WaiverTemplate[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch waiver templates: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(this.mapToTemplate);
    } catch (error) {
      console.error('Error fetching waiver templates:', error);
      throw error;
    }
  }

  async getTemplateById(id: string): Promise<WaiverTemplate> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch waiver template: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapToTemplate(data);
    } catch (error) {
      console.error('Error fetching waiver template:', error);
      throw error;
    }
  }

  async createTemplate(data: CreateWaiverTemplateDTO): Promise<WaiverTemplate> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(this.mapToApiTemplate(data)),
      });

      if (!response.ok) {
        throw new Error(`Failed to create waiver template: ${response.statusText}`);
      }

      const responseData = await response.json();
      return this.mapToTemplate(responseData);
    } catch (error) {
      console.error('Error creating waiver template:', error);
      throw error;
    }
  }

  async updateTemplate(id: string, data: UpdateWaiverTemplateDTO): Promise<WaiverTemplate> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/${id}/`, {
        method: 'PATCH',
        headers: await getAuthHeaders(),
        body: JSON.stringify(this.mapToApiTemplate(data)),
      });

      if (!response.ok) {
        throw new Error(`Failed to update waiver template: ${response.statusText}`);
      }

      const responseData = await response.json();
      return this.mapToTemplate(responseData);
    } catch (error) {
      console.error('Error updating waiver template:', error);
      throw error;
    }
  }

  async deleteTemplate(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/${id}/`, {
        method: 'DELETE',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to delete waiver template: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting waiver template:', error);
      throw error;
    }
  }

  async toggleTemplateActive(id: string, isActive: boolean): Promise<WaiverTemplate> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-templates/${id}/toggle-active/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify({ is_active: isActive }),
      });

      if (!response.ok) {
        throw new Error(`Failed to toggle template active status: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapToTemplate(data);
    } catch (error) {
      console.error('Error toggling template active status:', error);
      throw error;
    }
  }

  async getSubmissions(filters?: WaiverFilters): Promise<WaiverSubmission[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        if (filters.status) params.append('status', filters.status);
        if (filters.templateId) params.append('template_id', filters.templateId);
        if (filters.userId) params.append('user_id', filters.userId);
        if (filters.eventId) params.append('event_id', filters.eventId);
        if (filters.search) params.append('search', filters.search);
        if (filters.dateFrom) params.append('date_from', filters.dateFrom.toISOString());
        if (filters.dateTo) params.append('date_to', filters.dateTo.toISOString());
      }

      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/?${params}`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch waiver submissions: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(this.mapToSubmission);
    } catch (error) {
      console.error('Error fetching waiver submissions:', error);
      throw error;
    }
  }

  async getSubmissionById(id: string): Promise<WaiverSubmission> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/${id}/`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch waiver submission: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapToSubmission(data);
    } catch (error) {
      console.error('Error fetching waiver submission:', error);
      throw error;
    }
  }

  async submitWaiver(data: SubmitWaiverDTO): Promise<WaiverSubmission> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
        body: JSON.stringify(this.mapToApiSubmission(data)),
      });

      if (!response.ok) {
        throw new Error(`Failed to submit waiver: ${response.statusText}`);
      }

      const responseData = await response.json();
      return this.mapToSubmission(responseData);
    } catch (error) {
      console.error('Error submitting waiver:', error);
      throw error;
    }
  }

  async revokeSubmission(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/${id}/revoke/`, {
        method: 'POST',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to revoke waiver submission: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error revoking waiver submission:', error);
      throw error;
    }
  }

  async getSubmissionsByUser(userId: string): Promise<WaiverSubmission[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/?user_id=${userId}`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user waiver submissions: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(this.mapToSubmission);
    } catch (error) {
      console.error('Error fetching user waiver submissions:', error);
      throw error;
    }
  }

  async getSubmissionsByEvent(eventId: string): Promise<WaiverSubmission[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/waiver-submissions/?event_id=${eventId}`, {
        method: 'GET',
        headers: await getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch event waiver submissions: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(this.mapToSubmission);
    } catch (error) {
      console.error('Error fetching event waiver submissions:', error);
      throw error;
    }
  }

  async checkWaiverValid(userId: string, templateId: string): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiUrl}/api/waiver-submissions/check-valid/?user_id=${userId}&template_id=${templateId}`,
        {
          method: 'GET',
          headers: await getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to check waiver validity: ${response.statusText}`);
      }

      const data = await response.json();
      return data.is_valid;
    } catch (error) {
      console.error('Error checking waiver validity:', error);
      throw error;
    }
  }

  private mapToTemplate(data: any): WaiverTemplate {
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      content: data.content,
      type: data.type,
      isActive: data.is_active,
      requiresGuardianSignature: data.requires_guardian_signature,
      expiryDays: data.expiry_days,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    };
  }

  private mapToSubmission(data: any): WaiverSubmission {
    return {
      id: data.id,
      templateId: data.template_id,
      templateName: data.template_name,
      userId: data.user_id,
      participantName: data.participant_name,
      participantEmail: data.participant_email,
      participantPhone: data.participant_phone,
      guardianName: data.guardian_name,
      guardianEmail: data.guardian_email,
      guardianPhone: data.guardian_phone,
      signature: data.signature,
      signedAt: new Date(data.signed_at),
      ipAddress: data.ip_address,
      expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
      status: data.status,
      eventId: data.event_id,
      eventName: data.event_name,
      createdAt: new Date(data.created_at)
    };
  }

  private mapToApiTemplate(data: Partial<CreateWaiverTemplateDTO | UpdateWaiverTemplateDTO>): any {
    return {
      name: data.name,
      description: data.description,
      content: data.content,
      type: data.type,
      requires_guardian_signature: data.requiresGuardianSignature,
      expiry_days: data.expiryDays,
      is_active: (data as UpdateWaiverTemplateDTO).isActive
    };
  }

  private mapToApiSubmission(data: SubmitWaiverDTO): any {
    return {
      template_id: data.templateId,
      participant_name: data.participantName,
      participant_email: data.participantEmail,
      participant_phone: data.participantPhone,
      guardian_name: data.guardianName,
      guardian_email: data.guardianEmail,
      guardian_phone: data.guardianPhone,
      signature: data.signature,
      event_id: data.eventId
    };
  }
}

export const djangoWaiverRepository = new DjangoWaiverRepository();