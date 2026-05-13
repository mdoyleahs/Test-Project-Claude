import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { Label } from '@/shared/components/ui/label';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { 
  MessageSquare, Send, Mail, Phone, Users, Filter, 
  Calendar, Clock, AlertCircle, CheckCircle, Paperclip,
  UserPlus, Search
} from 'lucide-react';
import { format } from 'date-fns';

interface Message {
  id: string;
  subject: string;
  content: string;
  recipients: string[];
  recipientCount: number;
  sentDate: string;
  sentBy: string;
  type: 'email' | 'sms' | 'both';
  status: 'sent' | 'scheduled' | 'draft';
  category: 'general' | 'reminder' | 'announcement' | 'urgent';
}

interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: string;
}

interface MessageCenterProps {
  volunteerId?: string | null;
}

export const MessageCenter: React.FC<MessageCenterProps> = ({ volunteerId }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      subject: 'Upcoming Food Distribution - Volunteers Needed',
      content: 'We need volunteers for this Saturday\'s food distribution event...',
      recipients: ['all_volunteers'],
      recipientCount: 156,
      sentDate: '2025-01-15T10:30:00',
      sentBy: 'Admin',
      type: 'email',
      status: 'sent',
      category: 'announcement',
    },
    {
      id: '2',
      subject: 'Waiver Expiration Reminder',
      content: 'Your liability waiver is expiring soon. Please renew it...',
      recipients: ['expiring_waivers'],
      recipientCount: 23,
      sentDate: '2025-01-20T14:00:00',
      sentBy: 'System',
      type: 'both',
      status: 'scheduled',
      category: 'reminder',
    },
  ]);

  const [templates] = useState<MessageTemplate[]>([
    {
      id: '1',
      name: 'Welcome New Volunteer',
      subject: 'Welcome to Our Volunteer Team!',
      content: 'Dear {name},\n\nWelcome to our volunteer community! We\'re excited to have you join us...',
      category: 'general',
    },
    {
      id: '2',
      name: 'Event Reminder',
      subject: 'Reminder: {event} Tomorrow',
      content: 'This is a friendly reminder about tomorrow\'s {event} at {time}...',
      category: 'reminder',
    },
    {
      id: '3',
      name: 'Waiver Expiration',
      subject: 'Action Required: Waiver Expiring Soon',
      content: 'Your liability waiver will expire on {date}. Please renew it...',
      category: 'reminder',
    },
  ]);

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [messageForm, setMessageForm] = useState({
    subject: '',
    content: '',
    type: 'email',
    recipients: [] as string[],
    schedule: false,
    scheduleDate: '',
    scheduleTime: '',
  });

  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  const recipientGroups = [
    { id: 'all_volunteers', label: 'All Volunteers', count: 156 },
    { id: 'active_volunteers', label: 'Active Volunteers', count: 89 },
    { id: 'expiring_waivers', label: 'Expiring Waivers', count: 23 },
    { id: 'new_volunteers', label: 'New Volunteers (< 30 days)', count: 12 },
    { id: 'inactive_volunteers', label: 'Inactive (> 60 days)', count: 34 },
    { id: 'household_leaders', label: 'Household Leaders', count: 45 },
    { id: 'minors_guardians', label: 'Minor\'s Guardians', count: 18 },
  ];

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setMessageForm({
        ...messageForm,
        subject: template.subject,
        content: template.content,
      });
    }
    setSelectedTemplate(templateId);
  };

  const handleSendMessage = () => {
    console.log('Sending message:', { ...messageForm, recipients: selectedGroups });
    setIsComposeOpen(false);
    // Reset form
    setMessageForm({
      subject: '',
      content: '',
      type: 'email',
      recipients: [],
      schedule: false,
      scheduleDate: '',
      scheduleTime: '',
    });
    setSelectedGroups([]);
    setSelectedTemplate('');
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      sent: { className: 'bg-green-100 text-green-800', label: 'Sent' },
      scheduled: { className: 'bg-blue-100 text-blue-800', label: 'Scheduled' },
      draft: { className: 'bg-gray-100 text-gray-800', label: 'Draft' },
    };
    const variant = variants[status] || variants.draft;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getCategoryBadge = (category: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      general: { className: 'bg-gray-100 text-gray-800', label: 'General' },
      reminder: { className: 'bg-yellow-100 text-yellow-800', label: 'Reminder' },
      announcement: { className: 'bg-blue-100 text-blue-800', label: 'Announcement' },
      urgent: { className: 'bg-red-100 text-red-800', label: 'Urgent' },
    };
    const variant = variants[category] || variants.general;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Message Center
              </CardTitle>
              <CardDescription>
                {volunteerId 
                  ? 'Send messages to this volunteer' 
                  : 'Send messages to volunteer groups'}
              </CardDescription>
            </div>
            <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Send className="h-4 w-4 mr-2" />
                  Compose Message
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Compose Message</DialogTitle>
                  <DialogDescription>
                    Send a message to selected volunteer groups
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="template">Use Template (Optional)</Label>
                    <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a template..." />
                      </SelectTrigger>
                      <SelectContent>
                        {templates.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Recipients</Label>
                    <Card className="p-4">
                      <div className="space-y-2">
                        {recipientGroups.map((group) => (
                          <div key={group.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={group.id}
                                checked={selectedGroups.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedGroups([...selectedGroups, group.id]);
                                  } else {
                                    setSelectedGroups(selectedGroups.filter(g => g !== group.id));
                                  }
                                }}
                              />
                              <label
                                htmlFor={group.id}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                {group.label}
                              </label>
                            </div>
                            <Badge variant="outline">{group.count}</Badge>
                          </div>
                        ))}
                      </div>
                      {selectedGroups.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm text-gray-600">
                            Total recipients: {
                              selectedGroups.reduce((total, groupId) => {
                                const group = recipientGroups.find(g => g.id === groupId);
                                return total + (group?.count || 0);
                              }, 0)
                            }
                          </p>
                        </div>
                      )}
                    </Card>
                  </div>

                  <div>
                    <Label htmlFor="type">Message Type</Label>
                    <Select 
                      value={messageForm.type} 
                      onValueChange={(value) => setMessageForm({ ...messageForm, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email Only
                          </div>
                        </SelectItem>
                        <SelectItem value="sms">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            SMS Only
                          </div>
                        </SelectItem>
                        <SelectItem value="both">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Email & SMS
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={messageForm.subject}
                      onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })}
                      placeholder="Enter message subject..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="content">Message Content</Label>
                    <Textarea
                      id="content"
                      value={messageForm.content}
                      onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })}
                      placeholder="Enter your message..."
                      rows={8}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Available variables: {'{name}'}, {'{event}'}, {'{date}'}, {'{time}'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="schedule"
                      checked={messageForm.schedule}
                      onCheckedChange={(checked) => 
                        setMessageForm({ ...messageForm, schedule: checked as boolean })
                      }
                    />
                    <label
                      htmlFor="schedule"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Schedule for later
                    </label>
                  </div>

                  {messageForm.schedule && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="scheduleDate">Date</Label>
                        <Input
                          id="scheduleDate"
                          type="date"
                          value={messageForm.scheduleDate}
                          onChange={(e) => setMessageForm({ ...messageForm, scheduleDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="scheduleTime">Time</Label>
                        <Input
                          id="scheduleTime"
                          type="time"
                          value={messageForm.scheduleTime}
                          onChange={(e) => setMessageForm({ ...messageForm, scheduleTime: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsComposeOpen(false)}>
                      Cancel
                    </Button>
                    <Button variant="outline">
                      Save as Draft
                    </Button>
                    <Button onClick={handleSendMessage}>
                      {messageForm.schedule ? 'Schedule Message' : 'Send Message'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="sent" className="space-y-4">
            <TabsList>
              <TabsTrigger value="sent">Sent Messages</TabsTrigger>
              <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
              <TabsTrigger value="drafts">Drafts</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="sent" className="space-y-4">
              <div className="space-y-3">
                {messages.filter(m => m.status === 'sent').map((message) => (
                  <Card key={message.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{message.subject}</h4>
                            {getCategoryBadge(message.category)}
                            {getStatusBadge(message.status)}
                          </div>
                          <p className="text-sm text-gray-600">{message.content}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {message.recipientCount} recipients
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {format(new Date(message.sentDate), 'MMM dd, yyyy')}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {format(new Date(message.sentDate), 'h:mm a')}
                            </div>
                            <div className="flex items-center gap-1">
                              {message.type === 'email' && <Mail className="h-4 w-4" />}
                              {message.type === 'sms' && <Phone className="h-4 w-4" />}
                              {message.type === 'both' && (
                                <>
                                  <Mail className="h-4 w-4" />
                                  <Phone className="h-4 w-4" />
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="scheduled" className="space-y-4">
              <div className="space-y-3">
                {messages.filter(m => m.status === 'scheduled').map((message) => (
                  <Card key={message.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{message.subject}</h4>
                            {getCategoryBadge(message.category)}
                            {getStatusBadge(message.status)}
                          </div>
                          <p className="text-sm text-gray-600">{message.content}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {message.recipientCount} recipients
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Scheduled for {format(new Date(message.sentDate), 'MMM dd, yyyy h:mm a')}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="drafts">
              <div className="text-center py-8 text-gray-500">
                No draft messages
              </div>
            </TabsContent>

            <TabsContent value="templates" className="space-y-4">
              <div className="space-y-3">
                {templates.map((template) => (
                  <Card key={template.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h4 className="font-semibold">{template.name}</h4>
                          <p className="text-sm font-medium text-gray-700">{template.subject}</p>
                          <p className="text-sm text-gray-600">{template.content.substring(0, 100)}...</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              handleTemplateSelect(template.id);
                              setIsComposeOpen(true);
                            }}
                          >
                            Use Template
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};