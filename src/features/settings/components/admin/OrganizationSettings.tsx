/**
 * Organization Settings Component
 * Matches backend organization_settings table exactly
 * Backend fields from: backend/apps/system/models.py
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Button } from '@/shared/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { useToast } from '@/shared/hooks/use-toast';
import { OrganizationSettings as OrgSettingsType } from '../../types/system';
import ImageSelectorDialog from '@/shared/components/media/ImageSelectorDialog';
import { notifyLogoUpdated } from '../../hooks/useOrganizationLogo';
import { Globe, Palette, Clock, Save, Loader2, MapPin, Image as ImageIcon, Upload, X } from 'lucide-react';

interface Props {
  settings: OrgSettingsType;
  onUpdate: (updates: Partial<OrgSettingsType>) => Promise<OrgSettingsType>;
  saving: boolean;
  setSaving: (saving: boolean) => void;
}

const FONTS = [
  { value: 'Inter, system-ui, sans-serif', label: 'Inter' },
  { value: 'Roboto, sans-serif', label: 'Roboto' },
  { value: 'Open Sans, sans-serif', label: 'Open Sans' },
  { value: 'Lato, sans-serif', label: 'Lato' },
  { value: 'Montserrat, sans-serif', label: 'Montserrat' },
  { value: 'Poppins, sans-serif', label: 'Poppins' },
];

const TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
];

const CURRENCIES = [
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'GBP', label: 'British Pound (£)' },
  { value: 'CAD', label: 'Canadian Dollar (C$)' },
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
];

export default function OrganizationSettings({ settings, onUpdate, saving, setSaving }: Props) {
  const [formData, setFormData] = useState(settings);
  const [hasChanges, setHasChanges] = useState(false);
  const [logoDialogOpen, setLogoDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleChange = (field: keyof OrgSettingsType, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleLogoSelect = async (imageId: string) => {
    try {
      setSaving(true);

      // First, fetch the image details to get the URL
      const imageResponse = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8001'}/api/media/images/${imageId}/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!imageResponse.ok) {
        throw new Error('Failed to fetch image details');
      }

      const imageData = await imageResponse.json();

      // Immediately save logo_id to database
      const updated = await onUpdate({ logo_id: imageId });

      // Update form with all logo data from backend response
      setFormData(prev => ({
        ...prev,
        logo_id: updated.logo_id,
        logo_url: updated.logo_url,
        logo_title: updated.logo_title,
        logo_alt_text: updated.logo_alt_text,
        logo_blob_url: updated.logo_blob_url,
      }));

      toast({
        title: 'Success',
        description: 'Logo updated successfully',
      });

      // Notify Header and other components to refresh logo
      notifyLogoUpdated();
    } catch (error) {
      console.error('Error setting logo:', error);
      toast({
        title: 'Error',
        description: 'Failed to update logo',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoRemove = async () => {
    try {
      setSaving(true);

      // Set logo_id to null in database
      const updated = await onUpdate({ logo_id: null });

      // Clear logo fields in form
      setFormData(prev => ({
        ...prev,
        logo_id: null,
        logo_url: null,
        logo_title: null,
        logo_alt_text: null,
        logo_blob_url: null,
      }));

      toast({
        title: 'Success',
        description: 'Logo removed successfully',
      });

      // Notify Header and other components to refresh logo
      notifyLogoUpdated();
    } catch (error) {
      console.error('Error removing logo:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove logo',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Build update object with only changed fields
      const updates: Partial<OrgSettingsType> = {};
      (Object.keys(formData) as (keyof OrgSettingsType)[]).forEach(key => {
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
        description: 'Organization settings saved successfully',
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

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Basic Information
          </CardTitle>
          <CardDescription>
            Configure your organization's basic information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Organization Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Enter organization name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Contact Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="contact@organization.org"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              type="url"
              value={formData.website || ''}
              onChange={(e) => handleChange('website', e.target.value)}
              placeholder="https://www.organization.org"
            />
          </div>
        </CardContent>
      </Card>

      {/* Logo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Organization Logo
          </CardTitle>
          <CardDescription>
            Upload or select your organization's logo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.logo_url ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={formData.logo_url}
                  alt={formData.logo_alt_text || formData.name}
                  className="h-16 w-auto object-contain border rounded p-2"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{formData.logo_title || 'Current Logo'}</p>
                  <p className="text-xs text-muted-foreground">
                    Click "Change Logo" to select a different image or "Remove Logo" to clear
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setLogoDialogOpen(true)}
                    disabled={saving}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Change Logo
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleLogoRemove}
                    disabled={saving}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Remove Logo
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                No logo uploaded yet
              </p>
              <Button onClick={() => setLogoDialogOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Logo
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Address
          </CardTitle>
          <CardDescription>
            Organization's physical address
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address_street">Street Address</Label>
            <Input
              id="address_street"
              value={formData.address_street || ''}
              onChange={(e) => handleChange('address_street', e.target.value)}
              placeholder="123 Main Street"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address_line_2">Address Line 2</Label>
            <Input
              id="address_line_2"
              value={formData.address_line_2 || ''}
              onChange={(e) => handleChange('address_line_2', e.target.value)}
              placeholder="Suite 100 (optional)"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address_city">City</Label>
              <Input
                id="address_city"
                value={formData.address_city || ''}
                onChange={(e) => handleChange('address_city', e.target.value)}
                placeholder="Kansas City"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address_state">State</Label>
              <Input
                id="address_state"
                value={formData.address_state || ''}
                onChange={(e) => handleChange('address_state', e.target.value)}
                placeholder="MO"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address_zip">ZIP Code</Label>
              <Input
                id="address_zip"
                value={formData.address_zip || ''}
                onChange={(e) => handleChange('address_zip', e.target.value)}
                placeholder="64101"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address_country">Country</Label>
            <Input
              id="address_country"
              value={formData.address_country || 'USA'}
              onChange={(e) => handleChange('address_country', e.target.value)}
              placeholder="USA"
            />
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Appearance
          </CardTitle>
          <CardDescription>
            Customize the look and feel of your application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primary_color">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="primary_color"
                  type="color"
                  value={formData.primary_color || '#3B82F6'}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  className="h-10 w-20"
                />
                <Input
                  value={formData.primary_color || '#3B82F6'}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  placeholder="#3B82F6"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="secondary_color">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="secondary_color"
                  type="color"
                  value={formData.secondary_color || '#10B981'}
                  onChange={(e) => handleChange('secondary_color', e.target.value)}
                  className="h-10 w-20"
                />
                <Input
                  value={formData.secondary_color || '#10B981'}
                  onChange={(e) => handleChange('secondary_color', e.target.value)}
                  placeholder="#10B981"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accent_color">Accent Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="accent_color"
                  type="color"
                  value={formData.accent_color || '#F59E0B'}
                  onChange={(e) => handleChange('accent_color', e.target.value)}
                  className="h-10 w-20"
                />
                <Input
                  value={formData.accent_color || '#F59E0B'}
                  onChange={(e) => handleChange('accent_color', e.target.value)}
                  placeholder="#F59E0B"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="font_family">Body Font</Label>
              <Select
                value={formData.font_family || 'Inter, system-ui, sans-serif'}
                onValueChange={(value) => handleChange('font_family', value)}
              >
                <SelectTrigger id="font_family">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONTS.map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      <span style={{ fontFamily: font.value }}>{font.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="heading_font_family">Heading Font</Label>
              <Select
                value={formData.heading_font_family || formData.font_family || 'Inter, system-ui, sans-serif'}
                onValueChange={(value) => handleChange('heading_font_family', value)}
              >
                <SelectTrigger id="heading_font_family">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONTS.map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      <span style={{ fontFamily: font.value }}>{font.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regional Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Regional Settings
          </CardTitle>
          <CardDescription>
            Configure timezone, date format, and currency settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone *</Label>
              <Select
                value={formData.timezone}
                onValueChange={(value) => handleChange('timezone', value)}
              >
                <SelectTrigger id="timezone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language *</Label>
              <Select
                value={formData.language}
                onValueChange={(value) => handleChange('language', value)}
              >
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency *</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => handleChange('currency', value)}
              >
                <SelectTrigger id="currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((curr) => (
                    <SelectItem key={curr.value} value={curr.value}>
                      {curr.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date_format">Date Format *</Label>
              <Select
                value={formData.date_format}
                onValueChange={(value) => handleChange('date_format', value)}
              >
                <SelectTrigger id="date_format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time_format">Time Format *</Label>
              <Select
                value={formData.time_format}
                onValueChange={(value) => handleChange('time_format', value)}
              >
                <SelectTrigger id="time_format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="12h">12 Hour (AM/PM)</SelectItem>
                  <SelectItem value="24h">24 Hour</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Media */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media</CardTitle>
          <CardDescription>
            Connect your social media profiles
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="facebook_url">Facebook</Label>
              <Input
                id="facebook_url"
                value={formData.facebook_url || ''}
                onChange={(e) => handleChange('facebook_url', e.target.value)}
                placeholder="https://facebook.com/yourpage"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitter_url">Twitter/X</Label>
              <Input
                id="twitter_url"
                value={formData.twitter_url || ''}
                onChange={(e) => handleChange('twitter_url', e.target.value)}
                placeholder="https://twitter.com/yourhandle"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagram_url">Instagram</Label>
              <Input
                id="instagram_url"
                value={formData.instagram_url || ''}
                onChange={(e) => handleChange('instagram_url', e.target.value)}
                placeholder="https://instagram.com/yourhandle"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube_url">YouTube</Label>
              <Input
                id="youtube_url"
                value={formData.youtube_url || ''}
                onChange={(e) => handleChange('youtube_url', e.target.value)}
                placeholder="https://youtube.com/yourchannel"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn</Label>
              <Input
                id="linkedin_url"
                value={formData.linkedin_url || ''}
                onChange={(e) => handleChange('linkedin_url', e.target.value)}
                placeholder="https://linkedin.com/company/yourcompany"
              />
            </div>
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

      {/* Image Selector Dialog */}
      <ImageSelectorDialog
        open={logoDialogOpen}
        onOpenChange={setLogoDialogOpen}
        onSelect={handleLogoSelect}
        title="Select Organization Logo"
        description="Upload a new logo or select from existing assets"
      />
    </div>
  );
}
