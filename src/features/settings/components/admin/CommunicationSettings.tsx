/**
 * Communication Settings Component
 * Matches backend communication_settings table exactly
 * Backend fields from: backend/apps/system/models.py
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Button } from '@/shared/components/ui/button';
import { Switch } from '@/shared/components/ui/switch';
import { useToast } from '@/shared/hooks/use-toast';
import { CommunicationSettings as CommSettingsType } from '../../types/system';
import { Mail, MessageSquare, Bell, Save, Loader2 } from 'lucide-react';
import { Separator } from '@/shared/components/ui/separator';

interface Props {
  settings: CommSettingsType;
  onUpdate: (updates: Partial<CommSettingsType>) => Promise<CommSettingsType>;
  saving: boolean;
  setSaving: (saving: boolean) => void;
}

export default function CommunicationSettings({ settings, onUpdate, saving, setSaving }: Props) {
  const [formData, setFormData] = useState(settings);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  const handleChange = (field: keyof CommSettingsType, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Build update object with only changed fields
      const updates: Partial<CommSettingsType> = {};
      (Object.keys(formData) as (keyof CommSettingsType)[]).forEach(key => {
        if (key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
          if (formData[key] !== settings[key]) {
            updates[key] = formData[key];
          }
        }
      });

      if (Object.keys(updates).length === 0) {
        toast({
          title: 'No Changes',
          description: 'No changes to save',
        });
        return;
      }

      await onUpdate(updates);
      setHasChanges(false);

      toast({
        title: 'Success',
        description: 'Communication settings saved successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Save Button */}
      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      )}

      {/* Email Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Configuration
          </CardTitle>
          <CardDescription>
            Configure email service provider and SMTP settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email_provider">Email Provider</Label>
            <Input
              id="email_provider"
              value={formData.email_provider || ''}
              onChange={(e) => handleChange('email_provider', e.target.value)}
              placeholder="smtp, sendgrid, mailgun, etc."
            />
            <p className="text-sm text-muted-foreground">
              e.g., smtp, sendgrid, mailgun, ses
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email_from_address">From Email Address</Label>
              <Input
                id="email_from_address"
                type="email"
                value={formData.email_from_address || ''}
                onChange={(e) => handleChange('email_from_address', e.target.value)}
                placeholder="noreply@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email_from_name">From Name</Label>
              <Input
                id="email_from_name"
                value={formData.email_from_name || ''}
                onChange={(e) => handleChange('email_from_name', e.target.value)}
                placeholder="KC Dream Center"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email_reply_to">Reply-To Email</Label>
            <Input
              id="email_reply_to"
              type="email"
              value={formData.email_reply_to || ''}
              onChange={(e) => handleChange('email_reply_to', e.target.value)}
              placeholder="support@example.com"
            />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtp_host">SMTP Host</Label>
              <Input
                id="smtp_host"
                value={formData.smtp_host || ''}
                onChange={(e) => handleChange('smtp_host', e.target.value)}
                placeholder="smtp.gmail.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtp_port">SMTP Port</Label>
              <Input
                id="smtp_port"
                type="number"
                value={formData.smtp_port || ''}
                onChange={(e) => handleChange('smtp_port', e.target.value ? parseInt(e.target.value) : null)}
                placeholder="587"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtp_username">SMTP Username</Label>
              <Input
                id="smtp_username"
                value={formData.smtp_username || ''}
                onChange={(e) => handleChange('smtp_username', e.target.value)}
                placeholder="username@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtp_password_encrypted">SMTP Password (Encrypted)</Label>
              <Input
                id="smtp_password_encrypted"
                type="password"
                value={formData.smtp_password_encrypted || ''}
                onChange={(e) => handleChange('smtp_password_encrypted', e.target.value)}
                placeholder="••••••••"
              />
              <p className="text-sm text-muted-foreground">
                Password will be encrypted on server
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SMS Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            SMS Configuration
          </CardTitle>
          <CardDescription>
            Configure SMS service provider settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sms_provider">SMS Provider</Label>
            <Input
              id="sms_provider"
              value={formData.sms_provider || ''}
              onChange={(e) => handleChange('sms_provider', e.target.value)}
              placeholder="twilio, nexmo, etc."
            />
            <p className="text-sm text-muted-foreground">
              e.g., twilio, nexmo, plivo
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sms_from_number">SMS From Number</Label>
            <Input
              id="sms_from_number"
              type="tel"
              value={formData.sms_from_number || ''}
              onChange={(e) => handleChange('sms_from_number', e.target.value)}
              placeholder="+15551234567"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sms_api_key_encrypted">SMS API Key (Encrypted)</Label>
            <Input
              id="sms_api_key_encrypted"
              type="password"
              value={formData.sms_api_key_encrypted || ''}
              onChange={(e) => handleChange('sms_api_key_encrypted', e.target.value)}
              placeholder="••••••••"
            />
            <p className="text-sm text-muted-foreground">
              API key will be encrypted on server
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
          <CardDescription>
            Enable or disable notification channels
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="push_notifications_enabled">Push Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send push notifications to mobile devices
              </p>
            </div>
            <Switch
              id="push_notifications_enabled"
              checked={formData.push_notifications_enabled}
              onCheckedChange={(checked) => handleChange('push_notifications_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email_notifications_enabled">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send email notifications to users
              </p>
            </div>
            <Switch
              id="email_notifications_enabled"
              checked={formData.email_notifications_enabled}
              onCheckedChange={(checked) => handleChange('email_notifications_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="sms_notifications_enabled">SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send SMS/text notifications to users
              </p>
            </div>
            <Switch
              id="sms_notifications_enabled"
              checked={formData.sms_notifications_enabled}
              onCheckedChange={(checked) => handleChange('sms_notifications_enabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button at bottom */}
      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
