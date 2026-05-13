import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Switch } from '@/shared/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Badge } from '@/shared/components/ui/badge';
import { Clock, MapPin, Calendar, Bell, Package, Shirt } from 'lucide-react';
import { getPantrySettings, updatePantrySettings, PantrySettings } from '@/data/mockPantryData';
import { toast } from '@/shared/hooks/use-toast';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const PantrySettingsComponent = () => {
  const [settings, setSettings] = useState<PantrySettings[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    setLoading(true);
    const data = getPantrySettings();
    setSettings(data);
    setLoading(false);
  };

  const handleSettingsUpdate = (pantryType: 'food' | 'clothing', field: string, value: unknown) => {
    const updatedSettings = settings.map(s => {
      if (s.pantryType === pantryType) {
        if (field.includes('.')) {
          const [parent, child] = field.split('.');
          return {
            ...s,
            [parent]: {
              ...s[parent as keyof PantrySettings],
              [child]: value,
            },
          };
        }
        return { ...s, [field]: value };
      }
      return s;
    });
    setSettings(updatedSettings);
  };

  const handleSaveSettings = (pantryType: 'food' | 'clothing') => {
    const settingsToSave = settings.find(s => s.pantryType === pantryType);
    if (settingsToSave) {
      updatePantrySettings(settingsToSave);
      toast({
        title: 'Settings Saved',
        description: `${pantryType === 'food' ? 'Food' : 'Clothing'} pantry settings have been updated successfully.`,
      });
    }
  };

  const toggleOperatingDay = (pantryType: 'food' | 'clothing', day: string) => {
    const currentSettings = settings.find(s => s.pantryType === pantryType);
    if (currentSettings) {
      const updatedDays = currentSettings.operatingDays.includes(day)
        ? currentSettings.operatingDays.filter(d => d !== day)
        : [...currentSettings.operatingDays, day];
      handleSettingsUpdate(pantryType, 'operatingDays', updatedDays);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading settings...</div>;
  }

  const renderPantrySettings = (pantryType: 'food' | 'clothing') => {
    const pantrySettings = settings.find(s => s.pantryType === pantryType);
    if (!pantrySettings) return null;

    const icon = pantryType === 'food' ? <Package className="h-5 w-5" /> : <Shirt className="h-5 w-5" />;
    const title = pantryType === 'food' ? 'Food Pantry' : 'Clothing Pantry';

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {icon}
              {title} Schedule
            </CardTitle>
            <CardDescription>Configure operating days and hours</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-3 block">Operating Days</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map(day => (
                  <Badge
                    key={day}
                    variant={pantrySettings.operatingDays.includes(day) ? 'default' : 'outline'}
                    className="cursor-pointer px-3 py-1"
                    onClick={() => toggleOperatingDay(pantryType, day)}
                  >
                    {day}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`${pantryType}-open-time`}>Opening Time</Label>
                <Input
                  id={`${pantryType}-open-time`}
                  type="time"
                  value={pantrySettings.openTime}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'openTime', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor={`${pantryType}-close-time`}>Closing Time</Label>
                <Input
                  id={`${pantryType}-close-time`}
                  type="time"
                  value={pantrySettings.closeTime}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'closeTime', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`${pantryType}-duration`}>Appointment Duration (minutes)</Label>
                <Input
                  id={`${pantryType}-duration`}
                  type="number"
                  value={pantrySettings.appointmentDuration}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'appointmentDuration', parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor={`${pantryType}-max-slots`}>Max Appointments per Slot</Label>
                <Input
                  id={`${pantryType}-max-slots`}
                  type="number"
                  value={pantrySettings.maxAppointmentsPerSlot}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'maxAppointmentsPerSlot', parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Location
            </CardTitle>
            <CardDescription>Set the location for this pantry</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor={`${pantryType}-location-name`}>Location Name</Label>
              <Input
                id={`${pantryType}-location-name`}
                value={pantrySettings.location.name}
                onChange={(e) => handleSettingsUpdate(pantryType, 'location', {
                  ...pantrySettings.location,
                  name: e.target.value,
                })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor={`${pantryType}-location-address`}>Address</Label>
              <Input
                id={`${pantryType}-location-address`}
                value={pantrySettings.location.address}
                onChange={(e) => handleSettingsUpdate(pantryType, 'location', {
                  ...pantrySettings.location,
                  address: e.target.value,
                })}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Appointment Limits
            </CardTitle>
            <CardDescription>Configure how often guests can book appointments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor={`${pantryType}-limit-period`}>Limit Period</Label>
              <Select
                value={pantrySettings.appointmentLimits.limitPeriod}
                onValueChange={(value) => handleSettingsUpdate(pantryType, 'appointmentLimits', {
                  ...pantrySettings.appointmentLimits,
                  limitPeriod: value as 'week' | 'month' | 'none',
                })}
              >
                <SelectTrigger id={`${pantryType}-limit-period`} className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Weekly Limit</SelectItem>
                  <SelectItem value="month">Monthly Limit</SelectItem>
                  <SelectItem value="none">No Limit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {pantrySettings.appointmentLimits.limitPeriod !== 'none' && (
              <>
                {(pantrySettings.appointmentLimits.limitPeriod === 'week' || pantrySettings.appointmentLimits.limitPeriod === 'month') && (
                  <div>
                    <Label htmlFor={`${pantryType}-max-per-week`}>
                      Maximum Appointments per Week
                    </Label>
                    <Input
                      id={`${pantryType}-max-per-week`}
                      type="number"
                      min="0"
                      value={pantrySettings.appointmentLimits.maxPerWeek}
                      onChange={(e) => handleSettingsUpdate(pantryType, 'appointmentLimits', {
                        ...pantrySettings.appointmentLimits,
                        maxPerWeek: parseInt(e.target.value) || 0,
                      })}
                      className="mt-1 w-32"
                    />
                  </div>
                )}
                
                {pantrySettings.appointmentLimits.limitPeriod === 'month' && (
                  <div>
                    <Label htmlFor={`${pantryType}-max-per-month`}>
                      Maximum Appointments per Month
                    </Label>
                    <Input
                      id={`${pantryType}-max-per-month`}
                      type="number"
                      min="0"
                      value={pantrySettings.appointmentLimits.maxPerMonth}
                      onChange={(e) => handleSettingsUpdate(pantryType, 'appointmentLimits', {
                        ...pantrySettings.appointmentLimits,
                        maxPerMonth: parseInt(e.target.value) || 0,
                      })}
                      className="mt-1 w-32"
                    />
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>Configure appointment notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor={`${pantryType}-confirmation-email`}>Send Confirmation Emails</Label>
                <p className="text-sm text-muted-foreground">Email sent when appointment is booked</p>
              </div>
              <Switch
                id={`${pantryType}-confirmation-email`}
                checked={pantrySettings.notificationSettings.sendConfirmationEmail}
                onCheckedChange={(checked) => handleSettingsUpdate(pantryType, 'notificationSettings.sendConfirmationEmail', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor={`${pantryType}-reminder-email`}>Send Reminder Emails</Label>
                <p className="text-sm text-muted-foreground">Email reminder before appointment</p>
              </div>
              <Switch
                id={`${pantryType}-reminder-email`}
                checked={pantrySettings.notificationSettings.sendReminderEmail}
                onCheckedChange={(checked) => handleSettingsUpdate(pantryType, 'notificationSettings.sendReminderEmail', checked)}
              />
            </div>

            {pantrySettings.notificationSettings.sendReminderEmail && (
              <div>
                <Label htmlFor={`${pantryType}-reminder-hours`}>Email Reminder Hours Before</Label>
                <Input
                  id={`${pantryType}-reminder-hours`}
                  type="number"
                  value={pantrySettings.notificationSettings.reminderHoursBefore}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'notificationSettings.reminderHoursBefore', parseInt(e.target.value))}
                  className="mt-1 w-32"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor={`${pantryType}-sms-reminder`}>Send SMS Reminders</Label>
                <p className="text-sm text-muted-foreground">Text message reminder before appointment</p>
              </div>
              <Switch
                id={`${pantryType}-sms-reminder`}
                checked={pantrySettings.notificationSettings.sendSmsReminder}
                onCheckedChange={(checked) => handleSettingsUpdate(pantryType, 'notificationSettings.sendSmsReminder', checked)}
              />
            </div>

            {pantrySettings.notificationSettings.sendSmsReminder && (
              <div>
                <Label htmlFor={`${pantryType}-sms-hours`}>SMS Reminder Hours Before</Label>
                <Input
                  id={`${pantryType}-sms-hours`}
                  type="number"
                  value={pantrySettings.notificationSettings.smsReminderHoursBefore}
                  onChange={(e) => handleSettingsUpdate(pantryType, 'notificationSettings.smsReminderHoursBefore', parseInt(e.target.value))}
                  className="mt-1 w-32"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={() => handleSaveSettings(pantryType)}>
            Save {title} Settings
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Tabs defaultValue="food" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="food" className="flex items-center gap-2">
          <Package className="h-4 w-4" />
          Food Pantry
        </TabsTrigger>
        <TabsTrigger value="clothing" className="flex items-center gap-2">
          <Shirt className="h-4 w-4" />
          Clothing Pantry
        </TabsTrigger>
      </TabsList>
      <TabsContent value="food" className="mt-6">
        {renderPantrySettings('food')}
      </TabsContent>
      <TabsContent value="clothing" className="mt-6">
        {renderPantrySettings('clothing')}
      </TabsContent>
    </Tabs>
  );
};

export default PantrySettingsComponent;