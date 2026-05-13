import { WaiverRepository } from './repo.interface';
import {
  WaiverTemplate,
  WaiverSubmission,
  CreateWaiverTemplateDTO,
  UpdateWaiverTemplateDTO,
  SubmitWaiverDTO,
  WaiverFilters
} from '../types';

const mockTemplates: WaiverTemplate[] = [
  {
    id: '1',
    name: 'General Liability Waiver',
    description: 'Standard liability waiver for all participants',
    content: `<h2>Liability Waiver and Release Form</h2>
    <p>In consideration of being allowed to participate in activities...</p>`,
    type: 'general',
    isActive: true,
    requiresGuardianSignature: false,
    expiryDays: 365,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '2',
    name: 'Youth Activity Waiver',
    description: 'Waiver for participants under 18 years of age',
    content: `<h2>Youth Activity Waiver</h2>
    <p>I, as parent/guardian of the minor participant...</p>`,
    type: 'youth',
    isActive: true,
    requiresGuardianSignature: true,
    expiryDays: 180,
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2024-02-01')
  },
  {
    id: '3',
    name: 'Medical Information Form',
    description: 'Medical information and emergency contact form',
    content: `<h2>Medical Information</h2>
    <p>Please provide the following medical information...</p>`,
    type: 'medical',
    isActive: true,
    requiresGuardianSignature: false,
    expiryDays: 90,
    createdAt: new Date('2023-02-01'),
    updatedAt: new Date('2024-03-01')
  }
];

const mockSubmissions: WaiverSubmission[] = [
  {
    id: '1',
    templateId: '1',
    templateName: 'General Liability Waiver',
    userId: 'user1',
    participantName: 'John Doe',
    participantEmail: 'john.doe@example.com',
    participantPhone: '(555) 123-4567',
    signature: 'John Doe',
    signedAt: new Date('2024-03-01T10:30:00'),
    ipAddress: '192.168.1.1',
    expiresAt: new Date('2025-03-01'),
    status: 'active',
    createdAt: new Date('2024-03-01T10:30:00')
  },
  {
    id: '2',
    templateId: '2',
    templateName: 'Youth Activity Waiver',
    participantName: 'Jane Smith',
    participantEmail: 'jane@example.com',
    guardianName: 'Sarah Smith',
    guardianEmail: 'sarah@example.com',
    guardianPhone: '(555) 987-6543',
    signature: 'Sarah Smith',
    signedAt: new Date('2024-02-15T14:20:00'),
    status: 'active',
    eventId: 'event1',
    eventName: 'Youth Summer Camp',
    expiresAt: new Date('2024-08-15'),
    createdAt: new Date('2024-02-15T14:20:00')
  }
];

class MockWaiverRepository implements WaiverRepository {
  private templates: WaiverTemplate[] = [...mockTemplates];
  private submissions: WaiverSubmission[] = [...mockSubmissions];

  async getTemplates(): Promise<WaiverTemplate[]> {
    await this.simulateDelay();
    return [...this.templates];
  }

  async getTemplateById(id: string): Promise<WaiverTemplate> {
    await this.simulateDelay();
    const template = this.templates.find(t => t.id === id);
    if (!template) {
      throw new Error(`Template with id ${id} not found`);
    }
    return { ...template };
  }

  async createTemplate(data: CreateWaiverTemplateDTO): Promise<WaiverTemplate> {
    await this.simulateDelay();
    const newTemplate: WaiverTemplate = {
      ...data,
      id: `${this.templates.length + 1}`,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.templates.push(newTemplate);
    return { ...newTemplate };
  }

  async updateTemplate(id: string, data: UpdateWaiverTemplateDTO): Promise<WaiverTemplate> {
    await this.simulateDelay();
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error(`Template with id ${id} not found`);
    }
    this.templates[index] = {
      ...this.templates[index],
      ...data,
      updatedAt: new Date()
    };
    return { ...this.templates[index] };
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.simulateDelay();
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error(`Template with id ${id} not found`);
    }
    this.templates.splice(index, 1);
  }

  async toggleTemplateActive(id: string, isActive: boolean): Promise<WaiverTemplate> {
    await this.simulateDelay();
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error(`Template with id ${id} not found`);
    }
    this.templates[index] = {
      ...this.templates[index],
      isActive,
      updatedAt: new Date()
    };
    return { ...this.templates[index] };
  }

  async getSubmissions(filters?: WaiverFilters): Promise<WaiverSubmission[]> {
    await this.simulateDelay();
    let result = [...this.submissions];

    if (filters) {
      if (filters.status) {
        result = result.filter(s => s.status === filters.status);
      }
      if (filters.templateId) {
        result = result.filter(s => s.templateId === filters.templateId);
      }
      if (filters.userId) {
        result = result.filter(s => s.userId === filters.userId);
      }
      if (filters.eventId) {
        result = result.filter(s => s.eventId === filters.eventId);
      }
      if (filters.search) {
        const search = filters.search.toLowerCase();
        result = result.filter(s =>
          s.participantName.toLowerCase().includes(search) ||
          s.participantEmail.toLowerCase().includes(search)
        );
      }
      if (filters.dateFrom) {
        result = result.filter(s => s.signedAt >= filters.dateFrom);
      }
      if (filters.dateTo) {
        result = result.filter(s => s.signedAt <= filters.dateTo);
      }
    }

    return result;
  }

  async getSubmissionById(id: string): Promise<WaiverSubmission> {
    await this.simulateDelay();
    const submission = this.submissions.find(s => s.id === id);
    if (!submission) {
      throw new Error(`Submission with id ${id} not found`);
    }
    return { ...submission };
  }

  async submitWaiver(data: SubmitWaiverDTO): Promise<WaiverSubmission> {
    await this.simulateDelay();
    const template = this.templates.find(t => t.id === data.templateId);
    if (!template) {
      throw new Error(`Template with id ${data.templateId} not found`);
    }

    const newSubmission: WaiverSubmission = {
      ...data,
      id: `${this.submissions.length + 1}`,
      templateName: template.name,
      signedAt: new Date(),
      status: 'active',
      expiresAt: template.expiryDays
        ? new Date(Date.now() + template.expiryDays * 24 * 60 * 60 * 1000)
        : undefined,
      createdAt: new Date()
    };
    this.submissions.push(newSubmission);
    return { ...newSubmission };
  }

  async revokeSubmission(id: string): Promise<void> {
    await this.simulateDelay();
    const index = this.submissions.findIndex(s => s.id === id);
    if (index === -1) {
      throw new Error(`Submission with id ${id} not found`);
    }
    this.submissions[index] = {
      ...this.submissions[index],
      status: 'revoked'
    };
  }

  async getSubmissionsByUser(userId: string): Promise<WaiverSubmission[]> {
    await this.simulateDelay();
    return this.submissions.filter(s => s.userId === userId);
  }

  async getSubmissionsByEvent(eventId: string): Promise<WaiverSubmission[]> {
    await this.simulateDelay();
    return this.submissions.filter(s => s.eventId === eventId);
  }

  async checkWaiverValid(userId: string, templateId: string): Promise<boolean> {
    await this.simulateDelay();
    const submission = this.submissions.find(s =>
      s.userId === userId &&
      s.templateId === templateId &&
      s.status === 'active' &&
      (!s.expiresAt || s.expiresAt > new Date())
    );
    return !!submission;
  }

  private simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 100));
  }
}

export const mockWaiverRepository = new MockWaiverRepository();