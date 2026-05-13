export interface Location {
  id: string;
  title: string;
  street_address: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  created_at: string;
}

export interface CreateLocationDTO {
  title: string;
  street_address?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface UpdateLocationDTO extends Partial<CreateLocationDTO> {}