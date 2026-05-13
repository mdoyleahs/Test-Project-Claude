/**
 * App Settings Component
 * Admin-only system settings management
 * Connects to backend /api/system/ endpoints
 */

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { useToast } from '@/shared/hooks/use-toast';
import { Loader2, RefreshCw } from 'lucide-react';
import { useSystemSettings } from '../../hooks/useSystemSettings';
import { SystemSettingsTab } from '../../types/system';
import OrganizationSettings from './OrganizationSettings';
import CommunicationSettings from './CommunicationSettings';
import IntegrationsSettings from './IntegrationsSettings';

export default function AppSettings() {
  const {
    organizationSettings,
    communicationSettings,
    integrations,
    loading,
    error,
    refresh,
    updateOrganizationSettings,
    updateCommunicationSettings,
    createCommunicationSettings,
    updateIntegration,
    createIntegration,
    deleteIntegration,
  } = useSystemSettings();

  const [activeTab, setActiveTab] = useState<SystemSettingsTab>('organization');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleRefresh = async () => {
    try {
      await refresh();
      toast({
        title: 'Success',
        description: 'Settings refreshed successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to refresh settings',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !organizationSettings) {
    return (
      <Card className="p-6">
        <div className="text-center space-y-4">
          <p className="text-red-600">{error}</p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">App Settings</h2>
          <p className="text-muted-foreground">
            Configure your organization settings, communication, and integrations
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as SystemSettingsTab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="organization" className="mt-6">
          {organizationSettings && (
            <OrganizationSettings
              settings={organizationSettings}
              onUpdate={updateOrganizationSettings}
              saving={saving}
              setSaving={setSaving}
            />
          )}
        </TabsContent>

        <TabsContent value="communication" className="mt-6">
          {communicationSettings ? (
            <CommunicationSettings
              settings={communicationSettings}
              onUpdate={updateCommunicationSettings}
              saving={saving}
              setSaving={setSaving}
            />
          ) : (
            <Card className="p-6">
              <div className="text-center space-y-4">
                <p className="text-muted-foreground font-medium">
                  Communication Settings Not Configured
                </p>
                <p className="text-sm text-muted-foreground">
                  Initialize communication settings to configure email and SMS providers.
                </p>
                <Button onClick={async () => {
                  try {
                    setSaving(true);
                    await createCommunicationSettings();
                    toast({
                      title: 'Success',
                      description: 'Communication settings initialized successfully',
                    });
                  } catch (error) {
                    toast({
                      title: 'Error',
                      description: 'Failed to initialize communication settings',
                      variant: 'destructive',
                    });
                  } finally {
                    setSaving(false);
                  }
                }}>
                  Initialize Communication Settings
                </Button>
              </div>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="integrations" className="mt-6">
          <IntegrationsSettings
            integrations={integrations}
            onUpdate={updateIntegration}
            onCreate={createIntegration}
            onDelete={deleteIntegration}
            saving={saving}
            setSaving={setSaving}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
