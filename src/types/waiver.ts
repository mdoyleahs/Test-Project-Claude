export type WaiverType = 'adult' | 'minor';

export type WaiverFieldType = 
  | 'volunteer_name'
  | 'child_name'
  | 'volunteer_birthday'
  | 'child_birthday'
  | 'signature_date'
  | 'initials'
  | 'signature';

export interface WaiverField {
  id: string;
  type: WaiverFieldType;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
  required: boolean;
  label?: string;
}

export interface WaiverTemplate {
  id: string;
  name: string;
  waiver_type: WaiverType;
  description?: string;
  document_url: string;
  document_type: 'pdf' | 'docx';
  fields: WaiverField[];
  created_at: string;
  updated_at: string;
  is_active: boolean;
  order_index: number;
}

export interface WaiverSubmission {
  id: string;
  template_id: string;
  volunteer_id: string;
  field_values: Record<string, string | number | boolean | Date>;
  signature_data?: string;
  submitted_at: string;
  ip_address?: string;
  user_agent?: string;
}

export interface WaiverDraft {
  name: string;
  description?: string;
  document?: File;
  fields: WaiverField[];
}