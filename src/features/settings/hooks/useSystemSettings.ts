/**
 * Hook for managing system settings (Admin only)
 */

import { useState, useEffect } from 'react';
import { systemSettingsRepository } from '../data/system.repo.current';
import {
  OrganizationSettings,
  CommunicationSettings,
  Integration,
  IntegrationCreate,
  SystemStats
} from '../types/system';

export function useSystemSettings() {
  const [organizationSettings, setOrganizationSettings] = useState<OrganizationSettings | null>(null);
  const [communicationSettings, setCommunicationSettings] = useState<CommunicationSettings | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrganizationSettings = async () => {
    try {
      const data = await systemSettingsRepository.getOrganizationSettings();
      setOrganizationSettings(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load organization settings';
      setError(message);
      throw err;
    }
  };

  const loadCommunicationSettings = async () => {
    try {
      const data = await systemSettingsRepository.getCommunicationSettings();
      setCommunicationSettings(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load communication settings';
      setError(message);
      throw err;
    }
  };

  const loadIntegrations = async () => {
    try {
      const data = await systemSettingsRepository.listIntegrations();
      setIntegrations(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load integrations';
      setError(message);
      throw err;
    }
  };

  const loadSystemStats = async () => {
    try {
      const data = await systemSettingsRepository.getSystemStats();
      setSystemStats(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load system stats';
      setError(message);
      throw err;
    }
  };

  const loadAllSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      await Promise.all([
        loadOrganizationSettings(),
        loadCommunicationSettings().catch(() => null), // Communication settings might not exist
        loadIntegrations(),
        loadSystemStats()
      ]);
    } catch (err) {
      // Errors are already set in individual loaders
      console.error('Error loading settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllSettings();
  }, []);

  const updateOrganizationSettings = async (updates: Partial<OrganizationSettings>) => {
    try {
      const updated = await systemSettingsRepository.updateOrganizationSettings(updates);
      setOrganizationSettings(updated);
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update organization settings';
      setError(message);
      throw err;
    }
  };

  const updateCommunicationSettings = async (updates: Partial<CommunicationSettings>) => {
    try {
      const updated = await systemSettingsRepository.updateCommunicationSettings(updates);
      setCommunicationSettings(updated);
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update communication settings';
      setError(message);
      throw err;
    }
  };

  const updateIntegration = async (integrationId: string, updates: Partial<Integration>) => {
    try {
      const updated = await systemSettingsRepository.updateIntegration(integrationId, updates);
      setIntegrations(prev => prev.map(int => int.id === integrationId ? updated : int));
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update integration';
      setError(message);
      throw err;
    }
  };

  const createCommunicationSettings = async () => {
    try {
      const created = await systemSettingsRepository.createCommunicationSettings();
      setCommunicationSettings(created);
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create communication settings';
      setError(message);
      throw err;
    }
  };

  const createIntegration = async (data: IntegrationCreate) => {
    try {
      const created = await systemSettingsRepository.createIntegration(data);
      setIntegrations(prev => [...prev, created]);
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create integration';
      setError(message);
      throw err;
    }
  };

  const deleteIntegration = async (integrationId: string) => {
    try {
      await systemSettingsRepository.deleteIntegration(integrationId);
      setIntegrations(prev => prev.filter(int => int.id !== integrationId));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete integration';
      setError(message);
      throw err;
    }
  };

  return {
    organizationSettings,
    communicationSettings,
    integrations,
    systemStats,
    loading,
    error,
    refresh: loadAllSettings,
    updateOrganizationSettings,
    updateCommunicationSettings,
    createCommunicationSettings,
    updateIntegration,
    createIntegration,
    deleteIntegration,
  };
}
