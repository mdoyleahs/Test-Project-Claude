/**
 * Hook for fetching public organization settings
 * Used for footer, contact info, etc. - no authentication required
 */

import { useState, useEffect } from 'react';
import { apiUrl } from '@/shared/utils/apiConfig';

export interface PublicOrganizationSettings {
  name: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  address_street: string | null;
  address_line_2: string | null;
  address_city: string | null;
  address_state: string | null;
  address_zip: string | null;
  address_country: string | null;
}

export function useOrganizationSettings() {
  const [settings, setSettings] = useState<PublicOrganizationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${apiUrl}/api/system/settings/public/`);

        if (!response.ok) {
          throw new Error('Failed to fetch organization settings');
        }

        const data = await response.json();
        setSettings(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching organization settings:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return { settings, loading, error };
}
