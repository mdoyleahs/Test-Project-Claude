import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Switch } from '@/shared/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import {
  Settings,
  Check,
  X,
  AlertCircle,
  RefreshCw,
  Link,
  Key,
  Users,
  Mail,
  Zap,
  Shield,
  Database,
  Globe,
} from 'lucide-react';
import { useMailchimpSettings, useSaveMailchimpSettings, useTestMailchimpConnection, useMailchimpAccountInfo, useMailchimpLists, useMailchimpWebhooks, useSyncMailchimpSubscribers } from '../../hooks/useNewsletter';
import { useToast } from '@/shared/hooks/use-toast';

const MailchimpSettings: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [connected, setConnected] = useState(false);
  const [settings, setSettings] = useState({
    apiKey: '',
    serverPrefix: '',
    listId: '',
    fromName: 'Kansas City Dream Center',
    fromEmail: 'info@kcdreamcenter.org',
    replyToEmail: 'info@kcdreamcenter.org',
    enableDoubleOptIn: true,
    enableWelcomeEmail: true,
    syncSubscribers: true,
    syncFrequency: 'daily',
    enableWebhooks: true,
    trackOpens: true,
    trackClicks: true,
    enableGoogleAnalytics: false,
    googleAnalyticsCampaign: '',
    enableEcommerce: false,
    defaultTags: ['newsletter', 'website'],
    defaultSegments: [],
  });

  const [accountInfo, setAccountInfo] = useState<any>(null);
  const [lists, setLists] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await newsletterService.getMailchimpSettings();
      if (data) {
        setSettings(data);
        setConnected(!!data.apiKey);
        if (data.apiKey) {
          await loadAccountInfo();
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAccountInfo = async () => {
    try {
      const info = await newsletterService.getMailchimpAccountInfo();
      setAccountInfo(info);
      
      const listsData = await newsletterService.getMailchimpLists();
      setLists(listsData);
      
      const webhooksData = await newsletterService.getMailchimpWebhooks();
      setWebhooks(webhooksData);
    } catch (error) {
      console.error('Error loading account info:', error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      await newsletterService.saveMailchimpSettings(settings);
      toast({
        title: 'Success',
        description: 'Mailchimp settings saved successfully',
      });
      setConnected(!!settings.apiKey);
      if (settings.apiKey) {
        await loadAccountInfo();
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Error',
        description: 'Failed to save Mailchimp settings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      const result = await newsletterService.testMailchimpConnection(settings.apiKey, settings.serverPrefix);
      if (result.success) {
        toast({
          title: 'Success',
          description: 'Successfully connected to Mailchimp',
        });
        setConnected(true);
        await loadAccountInfo();
      } else {
        toast({
          title: 'Connection Failed',
          description: result.message || 'Failed to connect to Mailchimp',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error testing connection:', error);
      toast({
        title: 'Error',
        description: 'Failed to test Mailchimp connection',
        variant: 'destructive',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSyncSubscribers = async () => {
    try {
      setSyncing(true);
      const result = await newsletterService.syncMailchimpSubscribers();
      toast({
        title: 'Sync Complete',
        description: `Synced ${result.synced} subscribers. ${result.added} added, ${result.updated} updated.`,
      });
    } catch (error) {
      console.error('Error syncing subscribers:', error);
      toast({
        title: 'Error',
        description: 'Failed to sync subscribers',
        variant: 'destructive',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect from Mailchimp? This will not delete any data.')) {
      setSettings(prev => ({ ...prev, apiKey: '', serverPrefix: '', listId: '' }));
      setConnected(false);
      setAccountInfo(null);
      setLists([]);
      setWebhooks([]);
      toast({
        title: 'Disconnected',
        description: 'Mailchimp has been disconnected',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Mailchimp Integration</CardTitle>
              <CardDescription>
                Connect and configure your Mailchimp account for newsletter management
              </CardDescription>
            </div>
            <Badge variant={connected ? 'default' : 'secondary'} className="gap-1">
              {connected ? (
                <>
                  <Check className="h-3 w-3" />
                  Connected
                </>
              ) : (
                <>
                  <X className="h-3 w-3" />
                  Not Connected
                </>
              )}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {connected && accountInfo ? (
            <Alert className="mb-4">
              <Check className="h-4 w-4" />
              <AlertTitle>Connected to Mailchimp</AlertTitle>
              <AlertDescription>
                Account: {accountInfo.accountName} ({accountInfo.email})
                <br />
                Plan: {accountInfo.planType} | Subscribers: {accountInfo.totalSubscribers}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Setup Required</AlertTitle>
              <AlertDescription>
                Enter your Mailchimp API key and server prefix to connect your account.
                You can find these in your Mailchimp account settings under API keys.
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="connection" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="connection">Connection</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="sync">Sync</TabsTrigger>
              <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
            </TabsList>

            <TabsContent value="connection" className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="apiKey"
                      type="password"
                      value={settings.apiKey}
                      onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                      placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-us1"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => window.open('https://mailchimp.com/help/about-api-keys/', '_blank')}
                    >
                      <AlertCircle className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your Mailchimp API key for authentication
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serverPrefix">Server Prefix</Label>
                  <Input
                    id="serverPrefix"
                    value={settings.serverPrefix}
                    onChange={(e) => setSettings(prev => ({ ...prev, serverPrefix: e.target.value }))}
                    placeholder="us1"
                  />
                  <p className="text-xs text-muted-foreground">
                    The data center for your account (e.g., us1, us2, etc.)
                  </p>
                </div>

                {connected && lists.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="listId">Default List</Label>
                    <Select
                      value={settings.listId}
                      onValueChange={(value) => setSettings(prev => ({ ...prev, listId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a list" />
                      </SelectTrigger>
                      <SelectContent>
                        {lists.map(list => (
                          <SelectItem key={list.id} value={list.id}>
                            {list.name} ({list.stats.member_count} members)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      The default Mailchimp list for subscribers
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={handleTestConnection} disabled={testing || !settings.apiKey}>
                    {testing && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                    Test Connection
                  </Button>
                  <Button onClick={handleSaveSettings} disabled={loading}>
                    Save Settings
                  </Button>
                  {connected && (
                    <Button variant="outline" onClick={handleDisconnect}>
                      Disconnect
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Default Campaign Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fromName">From Name</Label>
                      <Input
                        id="fromName"
                        value={settings.fromName}
                        onChange={(e) => setSettings(prev => ({ ...prev, fromName: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fromEmail">From Email</Label>
                      <Input
                        id="fromEmail"
                        type="email"
                        value={settings.fromEmail}
                        onChange={(e) => setSettings(prev => ({ ...prev, fromEmail: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="replyToEmail">Reply-To Email</Label>
                    <Input
                      id="replyToEmail"
                      type="email"
                      value={settings.replyToEmail}
                      onChange={(e) => setSettings(prev => ({ ...prev, replyToEmail: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="doubleOptIn">Double Opt-In</Label>
                        <p className="text-sm text-muted-foreground">
                          Require email confirmation for new subscribers
                        </p>
                      </div>
                      <Switch
                        id="doubleOptIn"
                        checked={settings.enableDoubleOptIn}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableDoubleOptIn: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="welcomeEmail">Welcome Email</Label>
                        <p className="text-sm text-muted-foreground">
                          Send automated welcome email to new subscribers
                        </p>
                      </div>
                      <Switch
                        id="welcomeEmail"
                        checked={settings.enableWelcomeEmail}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableWelcomeEmail: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="trackOpens">Track Opens</Label>
                        <p className="text-sm text-muted-foreground">
                          Monitor when recipients open emails
                        </p>
                      </div>
                      <Switch
                        id="trackOpens"
                        checked={settings.trackOpens}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, trackOpens: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="trackClicks">Track Clicks</Label>
                        <p className="text-sm text-muted-foreground">
                          Monitor which links recipients click
                        </p>
                      </div>
                      <Switch
                        id="trackClicks"
                        checked={settings.trackClicks}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, trackClicks: checked }))}
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveSettings} disabled={loading}>
                    Save Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sync" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Subscriber Synchronization</CardTitle>
                  <CardDescription>
                    Keep your local subscribers in sync with Mailchimp
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="syncEnabled">Enable Auto-Sync</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically sync subscribers with Mailchimp
                      </p>
                    </div>
                    <Switch
                      id="syncEnabled"
                      checked={settings.syncSubscribers}
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, syncSubscribers: checked }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="syncFrequency">Sync Frequency</Label>
                    <Select
                      value={settings.syncFrequency}
                      onValueChange={(value) => setSettings(prev => ({ ...prev, syncFrequency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtime">Real-time</SelectItem>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-4 border-t">
                    <Button onClick={handleSyncSubscribers} disabled={syncing || !connected}>
                      {syncing && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                      Sync Now
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      Last synced: Never
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="webhooks" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Webhooks</CardTitle>
                  <CardDescription>
                    Configure webhooks to receive real-time updates from Mailchimp
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="webhooksEnabled">Enable Webhooks</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive real-time updates for subscriber events
                      </p>
                    </div>
                    <Switch
                      id="webhooksEnabled"
                      checked={settings.enableWebhooks}
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableWebhooks: checked }))}
                    />
                  </div>

                  {webhooks.length > 0 ? (
                    <div className="space-y-2">
                      <Label>Active Webhooks</Label>
                      {webhooks.map((webhook, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="text-sm font-medium">{webhook.url}</p>
                            <p className="text-xs text-muted-foreground">
                              Events: {webhook.events.join(', ')}
                            </p>
                          </div>
                          <Badge variant={webhook.active ? 'default' : 'secondary'}>
                            {webhook.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>No Webhooks Configured</AlertTitle>
                      <AlertDescription>
                        Enable webhooks to receive real-time updates for subscriber events
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button onClick={handleSaveSettings} disabled={loading}>
                    Save Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default MailchimpSettings;