/**
 * Integrations Settings Component
 * Matches backend integrations table exactly
 * Backend fields from: backend/apps/system/models.py
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Switch } from '@/shared/components/ui/switch';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { useToast } from '@/shared/hooks/use-toast';
import { Integration, IntegrationCreate } from '../../types/system';
import {
  Plug,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  Edit
} from 'lucide-react';

interface Props {
  integrations: Integration[];
  onUpdate: (integrationId: string, updates: Partial<Integration>) => Promise<Integration>;
  onCreate: (data: IntegrationCreate) => Promise<Integration>;
  onDelete: (integrationId: string) => Promise<void>;
  saving: boolean;
  setSaving: (saving: boolean) => void;
}

const INTEGRATION_TYPES = [
  'stripe', 'paypal', 'quickbooks', 'mailchimp',
  'google-calendar', 'gmail', 'slack', 'microsoft-teams'
];

const SYNC_FREQUENCIES = ['realtime', 'hourly', 'daily', 'weekly', 'manual'];

export default function IntegrationsSettings({
  integrations,
  onUpdate,
  onCreate,
  onDelete,
  saving,
  setSaving
}: Props) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);

  // Form state for creating/editing
  const [formData, setFormData] = useState<IntegrationCreate>({
    type: '',
    name: '',
    enabled: false,
    status: 'disconnected',
    config: {},
    sync_frequency: 'manual',
  });

  const { toast } = useToast();

  const handleToggleIntegration = async (integration: Integration) => {
    try {
      setTogglingId(integration.id);
      setSaving(true);

      await onUpdate(integration.id, {
        enabled: !integration.enabled,
        status: !integration.enabled ? 'connected' : 'disconnected'
      });

      toast({
        title: 'Success',
        description: `${integration.name} ${!integration.enabled ? 'enabled' : 'disabled'} successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update integration',
        variant: 'destructive',
      });
    } finally {
      setTogglingId(null);
      setSaving(false);
    }
  };

  const handleAddIntegration = async () => {
    if (!formData.type || !formData.name) {
      toast({
        title: 'Validation Error',
        description: 'Type and Name are required',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);
      await onCreate(formData);

      toast({
        title: 'Success',
        description: 'Integration created successfully',
      });

      setAddDialogOpen(false);
      // Reset form
      setFormData({
        type: '',
        name: '',
        enabled: false,
        status: 'disconnected',
        config: {},
        sync_frequency: 'manual',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create integration',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditIntegration = async () => {
    if (!selectedIntegration) return;

    try {
      setSaving(true);
      await onUpdate(selectedIntegration.id, formData);

      toast({
        title: 'Success',
        description: 'Integration updated successfully',
      });

      setEditDialogOpen(false);
      setSelectedIntegration(null);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update integration',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteIntegration = async () => {
    if (!selectedIntegration) return;

    try {
      setSaving(true);
      await onDelete(selectedIntegration.id);

      toast({
        title: 'Success',
        description: 'Integration deleted successfully',
      });

      setDeleteDialogOpen(false);
      setSelectedIntegration(null);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete integration',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const openEditDialog = (integration: Integration) => {
    setSelectedIntegration(integration);
    setFormData({
      type: integration.type,
      name: integration.name,
      enabled: integration.enabled,
      status: integration.status,
      config: integration.config || {},
      sync_frequency: integration.sync_frequency || 'manual',
    });
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (integration: Integration) => {
    setSelectedIntegration(integration);
    setDeleteDialogOpen(true);
  };

  const getStatusIcon = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'disconnected':
      default:
        return <XCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: Integration['status'], enabled: boolean) => {
    if (!enabled) {
      return <Badge variant="secondary">Disabled</Badge>;
    }

    switch (status) {
      case 'connected':
        return <Badge variant="default" className="bg-green-600">Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'disconnected':
      default:
        return <Badge variant="outline">Disconnected</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Plug className="h-5 w-5" />
                Integrations
              </CardTitle>
              <CardDescription>
                Manage third-party integrations and their configurations
              </CardDescription>
            </div>
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Integration
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {integrations.length === 0 ? (
            <div className="text-center py-8">
              <Plug className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No integrations configured yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Click "Add Integration" to connect third-party services
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {getStatusIcon(integration.status)}

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{integration.name}</h4>
                        {getStatusBadge(integration.status, integration.enabled)}
                      </div>

                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Type: {integration.type}</p>
                        {integration.last_sync && (
                          <p>Last synced: {new Date(integration.last_sync).toLocaleString()}</p>
                        )}
                        {integration.sync_frequency && (
                          <p>Sync frequency: {integration.sync_frequency}</p>
                        )}
                        {integration.error_message && integration.status === 'error' && (
                          <p className="text-red-600">Error: {integration.error_message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(integration)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDeleteDialog(integration)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Switch
                      checked={integration.enabled}
                      onCheckedChange={() => handleToggleIntegration(integration)}
                      disabled={togglingId === integration.id || saving}
                    />
                    {togglingId === integration.id && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Integration Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Integration</DialogTitle>
            <DialogDescription>
              Configure a new third-party integration
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type">Integration Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {INTEGRATION_TYPES.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Integration Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Stripe Payment Gateway"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sync_frequency">Sync Frequency</Label>
              <Select
                value={formData.sync_frequency}
                onValueChange={(value) => setFormData({ ...formData, sync_frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SYNC_FREQUENCIES.map(freq => (
                    <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="config">Configuration (JSON)</Label>
              <Textarea
                id="config"
                value={JSON.stringify(formData.config, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    setFormData({ ...formData, config: parsed });
                  } catch {
                    // Invalid JSON, just update the field
                  }
                }}
                placeholder='{"apiKey": "your_key", "secretKey": "your_secret"}'
                rows={6}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Enter configuration as valid JSON. Include API keys, secrets, and other settings.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="enabled"
                checked={formData.enabled}
                onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
              />
              <Label htmlFor="enabled">Enable immediately</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddIntegration} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create Integration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Integration Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Integration</DialogTitle>
            <DialogDescription>
              Update integration configuration
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-type">Integration Type</Label>
              <Input
                id="edit-type"
                value={formData.type}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-name">Integration Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-sync">Sync Frequency</Label>
              <Select
                value={formData.sync_frequency}
                onValueChange={(value) => setFormData({ ...formData, sync_frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SYNC_FREQUENCIES.map(freq => (
                    <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-config">Configuration (JSON)</Label>
              <Textarea
                id="edit-config"
                value={JSON.stringify(formData.config, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    setFormData({ ...formData, config: parsed });
                  } catch {
                    // Invalid JSON
                  }
                }}
                rows={8}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-enabled"
                checked={formData.enabled}
                onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
              />
              <Label htmlFor="edit-enabled">Enabled</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditIntegration} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Integration?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{selectedIntegration?.name}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteIntegration}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
