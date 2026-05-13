import { getDataSource } from './config';
import { mockAppSettingsServiceImpl } from './mockData/simpleServiceMocks';
import {
  AppSettings,
  DEFAULT_APP_SETTINGS,
  OrganizationSettings,
  CommunicationSettings,
  IntegrationSettings,
  SecuritySettings,
  FeatureFlags,
  Integration
} from '@/features/settings/types';

class AppSettingsService {
  private readonly SETTINGS_KEY = 'app_settings';
  private cachedSettings: AppSettings | null = null;

  async getSettings(): Promise<AppSettings> {
    // Try to load from localStorage first
    const stored = localStorage.getItem(this.SETTINGS_KEY);
    if (stored) {
      try {
        this.cachedSettings = JSON.parse(stored);
        return this.cachedSettings!;
      } catch (e) {
        console.error('Error parsing stored settings:', e);
      }
    }
    // Return default settings
    return this.getDefaultSettings();
  }

  async updateSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    const currentSettings = this.cachedSettings || DEFAULT_APP_SETTINGS;
    const updatedSettings = {
      ...currentSettings,
      ...settings,
      updatedAt: new Date(),
      updatedBy: 'current-user',
    };
    this.cachedSettings = updatedSettings;
    // Store in localStorage for persistence
    localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updatedSettings));
    return updatedSettings;
  }

  async updateOrganizationSettings(settings: Partial<OrganizationSettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    return this.updateSettings({
      organization: {
        ...currentSettings.organization,
        ...settings,
      },
    });
  }

  async updateCommunicationSettings(settings: Partial<CommunicationSettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    return this.updateSettings({
      communication: {
        ...currentSettings.communication,
        ...settings,
      },
    });
  }

  async updateIntegrationSettings(settings: Partial<IntegrationSettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    return this.updateSettings({
      integrations: {
        ...currentSettings.integrations,
        ...settings,
      },
    });
  }

  async updateSecuritySettings(settings: Partial<SecuritySettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    return this.updateSettings({
      security: {
        ...currentSettings.security,
        ...settings,
      },
    });
  }

  async updateFeatureFlags(features: Partial<FeatureFlags>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    return this.updateSettings({
      features: {
        ...currentSettings.features,
        ...features,
      },
    });
  }

  async toggleIntegration(integrationId: string, enabled: boolean): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    const integrations = currentSettings.integrations.integrations || [];
    const updated = integrations.map(integration =>
      integration.id === integrationId
        ? { ...integration, enabled, lastSync: enabled ? new Date() : integration.lastSync }
        : integration
    );

    return this.updateSettings({
      integrations: {
        ...currentSettings.integrations,
        integrations: updated,
      },
    });
  }

  async updateIntegrationConfig(integrationId: string, config: Record<string, any>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    const integrations = currentSettings.integrations.integrations || [];
    const updated = integrations.map(integration =>
      integration.id === integrationId
        ? { ...integration, config: { ...integration.config, ...config } }
        : integration
    );

    return this.updateSettings({
      integrations: {
        ...currentSettings.integrations,
        integrations: updated,
      },
    });
  }

  async uploadLogo(file: File): Promise<string> {
    // In production, this would upload to Azure Blob Storage
    // For now, convert to data URL for local storage
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        resolve(dataUrl);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async testEmailConfiguration(to: string): Promise<boolean> {
    // In production, this would call Django API
    console.log('Testing email configuration to:', to);
    // Simulate success
    return true;
  }

  async testSMSConfiguration(to: string): Promise<boolean> {
    // In production, this would call Django API
    console.log('Testing SMS configuration to:', to);
    // Simulate success
    return true;
  }

  async syncIntegration(integrationId: string): Promise<boolean> {
    // In production, this would call Django API
    console.log('Syncing integration:', integrationId);
    // Simulate success
    await this.toggleIntegration(integrationId, true);
    return true;
  }

  private getDefaultSettings(): AppSettings {
    return DEFAULT_APP_SETTINGS;
  }

  // Clear cached settings
  clearCache(): void {
    this.cachedSettings = null;
    localStorage.removeItem(this.SETTINGS_KEY);
  }
}

const appSettingsService = new AppSettingsService();
export { appSettingsService };
export default appSettingsService;