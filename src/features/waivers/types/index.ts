export interface WaiverTemplate {
  id: string;
  name: string;
  description?: string;
  content: string;
  type: 'general' | 'youth' | 'event' | 'medical';
  isActive: boolean;
  requiresGuardianSignature: boolean;
  expiryDays?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WaiverSubmission {
  id: string;
  templateId: string;
  templateName: string;
  userId?: string;
  participantName: string;
  participantEmail: string;
  participantPhone?: string;
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  signature: string;
  signedAt: Date;
  ipAddress?: string;
  expiresAt?: Date;
  status: 'active' | 'expired' | 'revoked';
  eventId?: string;
  eventName?: string;
  createdAt: Date;
}

export interface CreateWaiverTemplateDTO {
  name: string;
  description?: string;
  content: string;
  type: 'general' | 'youth' | 'event' | 'medical';
  requiresGuardianSignature: boolean;
  expiryDays?: number;
}

export interface UpdateWaiverTemplateDTO extends Partial<CreateWaiverTemplateDTO> {
  isActive?: boolean;
}

export interface SubmitWaiverDTO {
  templateId: string;
  participantName: string;
  participantEmail: string;
  participantPhone?: string;
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  signature: string;
  eventId?: string;
}

export interface WaiverFilters {
  status?: 'active' | 'expired' | 'revoked';
  templateId?: string;
  userId?: string;
  eventId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}