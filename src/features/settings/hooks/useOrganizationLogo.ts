/**
 * Lightweight hook for fetching organization logo
 * Used in Header and other components that need just the logo
 * Automatically refreshes when 'organizationLogoUpdated' event is dispatched
 */

import { useState, useEffect } from 'react';
import { systemSettingsRepository } from '../data/system.repo.current';

// Custom event for logo updates
export const LOGO_UPDATED_EVENT = 'organizationLogoUpdated';

export function useOrganizationLogo() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [organizationName, setOrganizationName] = useState<string>('Kansas City Dream Center');
  const [loading, setLoading] = useState(true);

  const loadLogo = async () => {
    try {
      setLoading(true);
      const settings = await systemSettingsRepository.getOrganizationSettings();
      setLogoUrl(settings.logo_url || null);
      setOrganizationName(settings.name);
    } catch (err) {
      console.error('Failed to load organization logo:', err);
      // Silently fail - use default logo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogo();

    // Listen for logo updates
    const handleLogoUpdate = () => {
      loadLogo();
    };

    window.addEventListener(LOGO_UPDATED_EVENT, handleLogoUpdate);

    return () => {
      window.removeEventListener(LOGO_UPDATED_EVENT, handleLogoUpdate);
    };
  }, []);

  return {
    logoUrl,
    organizationName,
    loading,
    refresh: loadLogo
  };
}

/**
 * Helper function to notify all components using useOrganizationLogo that the logo has been updated
 */
export function notifyLogoUpdated() {
  window.dispatchEvent(new CustomEvent(LOGO_UPDATED_EVENT));
}
