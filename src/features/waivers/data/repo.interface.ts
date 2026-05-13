import { 
  WaiverTemplate, 
  WaiverSubmission, 
  CreateWaiverTemplateDTO, 
  UpdateWaiverTemplateDTO, 
  SubmitWaiverDTO, 
  WaiverFilters 
} from '../types';

export interface WaiverRepository {
  // Template methods
  getTemplates(): Promise<WaiverTemplate[]>;
  getTemplateById(id: string): Promise<WaiverTemplate>;
  createTemplate(data: CreateWaiverTemplateDTO): Promise<WaiverTemplate>;
  updateTemplate(id: string, data: UpdateWaiverTemplateDTO): Promise<WaiverTemplate>;
  deleteTemplate(id: string): Promise<void>;
  toggleTemplateActive(id: string, isActive: boolean): Promise<WaiverTemplate>;
  
  // Submission methods
  getSubmissions(filters?: WaiverFilters): Promise<WaiverSubmission[]>;
  getSubmissionById(id: string): Promise<WaiverSubmission>;
  submitWaiver(data: SubmitWaiverDTO): Promise<WaiverSubmission>;
  revokeSubmission(id: string): Promise<void>;
  getSubmissionsByUser(userId: string): Promise<WaiverSubmission[]>;
  getSubmissionsByEvent(eventId: string): Promise<WaiverSubmission[]>;
  checkWaiverValid(userId: string, templateId: string): Promise<boolean>;
}