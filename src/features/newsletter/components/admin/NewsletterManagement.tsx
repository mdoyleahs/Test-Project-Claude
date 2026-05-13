import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Plus, Send, Mail, Users, BarChart, Settings } from 'lucide-react';
import NewsletterList from './NewsletterList';
import NewsletterEditor from './NewsletterEditor';
import SubscriberManagement from './SubscriberManagement';
import CampaignAnalytics from './CampaignAnalytics';
import MailchimpSettings from './MailchimpSettings';

export const NewsletterManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [selectedNewsletter, setSelectedNewsletter] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateNewsletter = () => {
    setIsCreating(true);
    setSelectedNewsletter(null);
    setActiveTab('editor');
  };

  const handleEditNewsletter = (id: string) => {
    setSelectedNewsletter(id);
    setIsCreating(false);
    setActiveTab('editor');
  };

  const handleBackToList = () => {
    setActiveTab('campaigns');
    setIsCreating(false);
    setSelectedNewsletter(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Newsletter Management</h2>
          <p className="text-muted-foreground">
            Design, send, and track your email campaigns with Mailchimp integration
          </p>
        </div>
        {activeTab === 'campaigns' && (
          <Button onClick={handleCreateNewsletter} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Newsletter
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="campaigns" className="gap-2">
            <Mail className="h-4 w-4" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="editor" className="gap-2" disabled={!isCreating && !selectedNewsletter}>
            <Send className="h-4 w-4" />
            Editor
          </TabsTrigger>
          <TabsTrigger value="subscribers" className="gap-2">
            <Users className="h-4 w-4" />
            Subscribers
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-4">
          <NewsletterList onEdit={handleEditNewsletter} />
        </TabsContent>

        <TabsContent value="editor" className="space-y-4">
          <NewsletterEditor 
            newsletterId={selectedNewsletter}
            isCreating={isCreating}
            onBack={handleBackToList}
          />
        </TabsContent>

        <TabsContent value="subscribers" className="space-y-4">
          <SubscriberManagement />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <CampaignAnalytics />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <MailchimpSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NewsletterManagement;