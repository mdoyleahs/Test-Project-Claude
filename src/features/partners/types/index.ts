export interface Partner {
  id: string;
  name: string;
  description: string;
  logo?: string;
  website?: string;
  partnerType?: 'corporate' | 'nonprofit' | 'government' | 'community' | 'faith-based' | 'other';
  isActive: boolean;
  displayOrder?: number;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  partnershipStartDate?: Date;
  partnershipEndDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

export interface PartnerFormData {
  name: string;
  description: string;
  logo?: string;
  website?: string;
  partnerType?: 'corporate' | 'nonprofit' | 'government' | 'community' | 'faith-based' | 'other';
  isActive: boolean;
  displayOrder?: number;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  partnershipStartDate?: Date;
  partnershipEndDate?: Date;
  notes?: string;
}

export const PARTNER_TYPES = [
  { value: 'corporate', label: 'Corporate' },
  { value: 'nonprofit', label: 'Non-Profit' },
  { value: 'government', label: 'Government' },
  { value: 'community', label: 'Community Organization' },
  { value: 'faith-based', label: 'Faith-Based' },
  { value: 'other', label: 'Other' },
] as const;