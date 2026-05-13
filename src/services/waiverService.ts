import { WaiverTemplate, WaiverSubmission, WaiverField } from '@/types/waiver';
import { getDataSource } from './config';
import { mockWaiverServiceImpl } from './mockData/simpleServiceMocks';

class WaiverService {
  async getWaiverTemplates(): Promise<WaiverTemplate[]> {
    // Always use mock data for now
    return await mockWaiverServiceImpl.getWaivers();
  }

  async getWaiverTemplate(id: string): Promise<WaiverTemplate | null> {
    const templates = await this.getWaiverTemplates();
    return templates.find(t => t.id === id) || null;
  }

  async createWaiverTemplate(template: Omit<WaiverTemplate, 'id' | 'created_at' | 'updated_at'>): Promise<WaiverTemplate> {
    const newTemplate: WaiverTemplate = {
      ...template,
      id: `waiver-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    return newTemplate;
  }

  async updateWaiverTemplate(id: string, updates: Partial<WaiverTemplate>): Promise<WaiverTemplate> {
    const existing = await this.getWaiverTemplate(id);
    if (!existing) throw new Error('Waiver template not found');

    return {
      ...existing,
      ...updates,
      id,
      updated_at: new Date().toISOString()
    };
  }

  async deleteWaiverTemplate(id: string): Promise<void> {
    // Mock implementation - just log for now
    console.log('Mock delete waiver template:', id);
  }

  async uploadWaiverDocument(file: File): Promise<string> {
    // Mock implementation - return a fake URL
    const fileName = `waivers/${Date.now()}-${file.name}`;
    return `/mock-documents/${fileName}`;
  }

  async submitWaiver(submission: Omit<WaiverSubmission, 'id' | 'submitted_at'>): Promise<WaiverSubmission> {
    const newSubmission: WaiverSubmission = {
      ...submission,
      id: `submission-${Date.now()}`,
      submitted_at: new Date().toISOString()
    };
    return newSubmission;
  }

  async getWaiverSubmissions(volunteerId?: string): Promise<WaiverSubmission[]> {
    // Mock implementation - return empty array for now
    console.log('Mock get waiver submissions for volunteer:', volunteerId);
    return [];
  }

  async reorderTemplates(templateIds: string[]): Promise<void> {
    // Mock implementation - just log for now
    console.log('Mock reorder templates:', templateIds);
  }
}

const waiverService = new WaiverService();
export { waiverService };
export default waiverService;