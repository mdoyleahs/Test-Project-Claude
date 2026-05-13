import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Switch } from '@/shared/components/ui/switch';
import { Badge } from '@/shared/components/ui/badge';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  Calendar,
  Users,
  Image,
  Type,
  Link,
  Columns,
  Plus,
  Trash2,
  Move,
  Settings,
  Code,
  Palette,
  Layout,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
} from 'lucide-react';
import { useNewsletter, useCreateNewsletter, useUpdateNewsletter, useSendTestEmail, useScheduleNewsletter, useSendNewsletter } from '../../hooks/useNewsletter';
import { Newsletter, NewsletterTemplate, ContentBlock } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';
import { DateTimePicker } from '@/shared/components/ui/date-time-picker';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';

interface NewsletterEditorProps {
  newsletterId?: string | null;
  isCreating: boolean;
  onBack: () => void;
}

const NewsletterEditor: React.FC<NewsletterEditorProps> = ({ newsletterId, isCreating, onBack }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newsletter, setNewsletter] = useState<Partial<Newsletter>>({
    name: '',
    subject: '',
    previewText: '',
    fromName: 'Kansas City Dream Center',
    fromEmail: 'info@kcdreamcenter.org',
    replyTo: 'info@kcdreamcenter.org',
    status: 'draft',
    content: [],
    template: 'default',
    settings: {
      trackOpens: true,
      trackClicks: true,
      googleAnalytics: false,
      autoFooter: true,
      inlineCss: true,
    },
  });
  const [selectedTemplate, setSelectedTemplate] = useState('default');
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState('design');

  const templates: NewsletterTemplate[] = [
    { id: 'default', name: 'Default', description: 'Clean and simple template', thumbnail: '/templates/default.png' },
    { id: 'modern', name: 'Modern', description: 'Contemporary design with bold headers', thumbnail: '/templates/modern.png' },
    { id: 'classic', name: 'Classic', description: 'Traditional newsletter layout', thumbnail: '/templates/classic.png' },
    { id: 'minimal', name: 'Minimal', description: 'Minimalist design focused on content', thumbnail: '/templates/minimal.png' },
  ];

  const contentBlockTypes = [
    { type: 'text', label: 'Text', icon: Type },
    { type: 'image', label: 'Image', icon: Image },
    { type: 'button', label: 'Button', icon: Link },
    { type: 'divider', label: 'Divider', icon: Columns },
    { type: 'spacer', label: 'Spacer', icon: Move },
    { type: 'social', label: 'Social Links', icon: Users },
    { type: 'html', label: 'HTML', icon: Code },
  ];

  useEffect(() => {
    if (newsletterId && !isCreating) {
      loadNewsletter();
    }
  }, [newsletterId]);

  const loadNewsletter = async () => {
    if (!newsletterId) return;
    
    try {
      setLoading(true);
      const data = await newsletterService.getNewsletter(newsletterId);
      setNewsletter(data);
      setSelectedTemplate(data.template || 'default');
    } catch (error) {
      console.error('Error loading newsletter:', error);
      toast({
        title: 'Error',
        description: 'Failed to load newsletter',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      if (isCreating) {
        const created = await newsletterService.createNewsletter(newsletter as Newsletter);
        toast({
          title: 'Success',
          description: 'Newsletter created successfully',
        });
        onBack();
      } else if (newsletterId) {
        await newsletterService.updateNewsletter(newsletterId, newsletter as Newsletter);
        toast({
          title: 'Success',
          description: 'Newsletter saved successfully',
        });
      }
    } catch (error) {
      console.error('Error saving newsletter:', error);
      toast({
        title: 'Error',
        description: 'Failed to save newsletter',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    try {
      await newsletterService.sendTestEmail(newsletterId || '', ['test@example.com']);
      toast({
        title: 'Success',
        description: 'Test email sent successfully',
      });
    } catch (error) {
      console.error('Error sending test:', error);
      toast({
        title: 'Error',
        description: 'Failed to send test email',
        variant: 'destructive',
      });
    }
  };

  const handleSchedule = async (date: Date) => {
    try {
      await newsletterService.scheduleNewsletter(newsletterId || '', date);
      toast({
        title: 'Success',
        description: `Newsletter scheduled for ${date.toLocaleString()}`,
      });
      onBack();
    } catch (error) {
      console.error('Error scheduling newsletter:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule newsletter',
        variant: 'destructive',
      });
    }
  };

  const addContentBlock = (type: string) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type,
      content: '',
      settings: {},
    };
    
    setNewsletter(prev => ({
      ...prev,
      content: [...(prev.content || []), newBlock],
    }));
  };

  const updateContentBlock = (index: number, updates: Partial<ContentBlock>) => {
    setNewsletter(prev => ({
      ...prev,
      content: prev.content?.map((block, i) => 
        i === index ? { ...block, ...updates } : block
      ) || [],
    }));
  };

  const deleteContentBlock = (index: number) => {
    setNewsletter(prev => ({
      ...prev,
      content: prev.content?.filter((_, i) => i !== index) || [],
    }));
  };

  const moveContentBlock = (index: number, direction: 'up' | 'down') => {
    const newContent = [...(newsletter.content || [])];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < newContent.length) {
      [newContent[index], newContent[newIndex]] = [newContent[newIndex], newContent[index]];
      setNewsletter(prev => ({ ...prev, content: newContent }));
    }
  };

  const renderContentBlockEditor = (block: ContentBlock, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <div className="flex gap-2 mb-2">
              <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, bold: !block.settings?.bold }})}>
                <Bold className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, italic: !block.settings?.italic }})}>
                <Italic className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, underline: !block.settings?.underline }})}>
                <Underline className="h-4 w-4" />
              </Button>
              <div className="flex gap-1 ml-2">
                <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, align: 'left' }})}>
                  <AlignLeft className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, align: 'center' }})}>
                  <AlignCenter className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => updateContentBlock(index, { settings: { ...block.settings, align: 'right' }})}>
                  <AlignRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Textarea
              value={block.content}
              onChange={(e) => updateContentBlock(index, { content: e.target.value })}
              placeholder="Enter your text content..."
              rows={4}
            />
          </div>
        );
      
      case 'image':
        return (
          <div className="space-y-2">
            <Input
              type="url"
              value={block.content}
              onChange={(e) => updateContentBlock(index, { content: e.target.value })}
              placeholder="Image URL"
            />
            <Input
              value={block.settings?.alt || ''}
              onChange={(e) => updateContentBlock(index, { settings: { ...block.settings, alt: e.target.value }})}
              placeholder="Alt text"
            />
            {block.content && (
              <img src={block.content} alt={block.settings?.alt} className="w-full rounded" />
            )}
          </div>
        );
      
      case 'button':
        return (
          <div className="space-y-2">
            <Input
              value={block.content}
              onChange={(e) => updateContentBlock(index, { content: e.target.value })}
              placeholder="Button text"
            />
            <Input
              type="url"
              value={block.settings?.href || ''}
              onChange={(e) => updateContentBlock(index, { settings: { ...block.settings, href: e.target.value }})}
              placeholder="Button link"
            />
            <Select
              value={block.settings?.variant || 'primary'}
              onValueChange={(value) => updateContentBlock(index, { settings: { ...block.settings, variant: value }})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
                <SelectItem value="outline">Outline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
      
      case 'html':
        return (
          <Textarea
            value={block.content}
            onChange={(e) => updateContentBlock(index, { content: e.target.value })}
            placeholder="Enter custom HTML..."
            rows={6}
            className="font-mono text-sm"
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Campaigns
          </Button>
          <div>
            <h3 className="text-2xl font-bold">
              {isCreating ? 'Create Newsletter' : 'Edit Newsletter'}
            </h3>
            {newsletter.status && (
              <Badge variant="outline" className="mt-1">
                {newsletter.status}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSendTest}>
            <Eye className="h-4 w-4 mr-2" />
            Send Test
          </Button>
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Draft'}
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Schedule Newsletter</DialogTitle>
                <DialogDescription>
                  Choose when to send this newsletter to your subscribers
                </DialogDescription>
              </DialogHeader>
              <DateTimePicker onSelect={handleSchedule} />
            </DialogContent>
          </Dialog>
          <Button className="bg-green-600 hover:bg-green-700">
            <Send className="h-4 w-4 mr-2" />
            Send Now
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="design">Design</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="recipients">Recipients</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="design" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Campaign Name</Label>
                  <Input
                    id="name"
                    value={newsletter.name}
                    onChange={(e) => setNewsletter(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Internal campaign name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Email Subject</Label>
                  <Input
                    id="subject"
                    value={newsletter.subject}
                    onChange={(e) => setNewsletter(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="Email subject line"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="preview">Preview Text</Label>
                <Input
                  id="preview"
                  value={newsletter.previewText}
                  onChange={(e) => setNewsletter(prev => ({ ...prev, previewText: e.target.value }))}
                  placeholder="Text that appears in email client preview"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Template</CardTitle>
              <CardDescription>Choose a template for your newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                {templates.map(template => (
                  <div
                    key={template.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedTemplate === template.id ? 'border-primary ring-2 ring-primary' : 'hover:border-gray-400'
                    }`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <div className="aspect-video bg-gray-100 rounded mb-2"></div>
                    <h4 className="font-medium">{template.name}</h4>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Blocks</CardTitle>
              <CardDescription>Build your newsletter content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  {contentBlockTypes.map(blockType => (
                    <Button
                      key={blockType.type}
                      variant="outline"
                      size="sm"
                      onClick={() => addContentBlock(blockType.type)}
                    >
                      <blockType.icon className="h-4 w-4 mr-2" />
                      {blockType.label}
                    </Button>
                  ))}
                </div>

                <div className="space-y-2">
                  {newsletter.content?.map((block, index) => (
                    <Card key={block.id} className={`${selectedBlock === index ? 'ring-2 ring-primary' : ''}`}>
                      <CardHeader className="py-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary">{block.type}</Badge>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => moveContentBlock(index, 'up')}
                              disabled={index === 0}
                            >
                              ↑
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => moveContentBlock(index, 'down')}
                              disabled={index === (newsletter.content?.length || 0) - 1}
                            >
                              ↓
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteContentBlock(index)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent onClick={() => setSelectedBlock(index)}>
                        {renderContentBlockEditor(block, index)}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sender Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fromName">From Name</Label>
                  <Input
                    id="fromName"
                    value={newsletter.fromName}
                    onChange={(e) => setNewsletter(prev => ({ ...prev, fromName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fromEmail">From Email</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={newsletter.fromEmail}
                    onChange={(e) => setNewsletter(prev => ({ ...prev, fromEmail: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="replyTo">Reply To Email</Label>
                <Input
                  id="replyTo"
                  type="email"
                  value={newsletter.replyTo}
                  onChange={(e) => setNewsletter(prev => ({ ...prev, replyTo: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tracking Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="trackOpens">Track Opens</Label>
                  <p className="text-sm text-muted-foreground">Monitor when recipients open your email</p>
                </div>
                <Switch
                  id="trackOpens"
                  checked={newsletter.settings?.trackOpens}
                  onCheckedChange={(checked) => setNewsletter(prev => ({
                    ...prev,
                    settings: { ...prev.settings, trackOpens: checked }
                  }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="trackClicks">Track Clicks</Label>
                  <p className="text-sm text-muted-foreground">Monitor which links recipients click</p>
                </div>
                <Switch
                  id="trackClicks"
                  checked={newsletter.settings?.trackClicks}
                  onCheckedChange={(checked) => setNewsletter(prev => ({
                    ...prev,
                    settings: { ...prev.settings, trackClicks: checked }
                  }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="googleAnalytics">Google Analytics</Label>
                  <p className="text-sm text-muted-foreground">Add UTM parameters to track in Google Analytics</p>
                </div>
                <Switch
                  id="googleAnalytics"
                  checked={newsletter.settings?.googleAnalytics}
                  onCheckedChange={(checked) => setNewsletter(prev => ({
                    ...prev,
                    settings: { ...prev.settings, googleAnalytics: checked }
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recipients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Recipients</CardTitle>
              <CardDescription>Choose who will receive this newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Audience</Label>
                  <Select defaultValue="all">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subscribers</SelectItem>
                      <SelectItem value="active">Active Subscribers</SelectItem>
                      <SelectItem value="segment">Custom Segment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Total Recipients</p>
                      <p className="text-sm text-muted-foreground">Based on selected criteria</p>
                    </div>
                    <div className="text-2xl font-bold">1,245</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Preview</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant={previewMode === 'desktop' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('desktop')}
                  >
                    Desktop
                  </Button>
                  <Button
                    variant={previewMode === 'mobile' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('mobile')}
                  >
                    Mobile
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className={`mx-auto ${previewMode === 'mobile' ? 'max-w-sm' : 'max-w-2xl'}`}>
                <div className="border rounded-lg p-4 bg-white">
                  <div className="mb-4 pb-4 border-b">
                    <p className="text-sm text-muted-foreground">From: {newsletter.fromName} &lt;{newsletter.fromEmail}&gt;</p>
                    <p className="text-sm text-muted-foreground">Subject: {newsletter.subject}</p>
                  </div>
                  <div className="space-y-4">
                    {newsletter.content?.map((block, index) => (
                      <div key={block.id}>
                        {block.type === 'text' && <div dangerouslySetInnerHTML={{ __html: block.content }} />}
                        {block.type === 'image' && <img src={block.content} alt={block.settings?.alt} className="w-full" />}
                        {block.type === 'button' && (
                          <div className="text-center">
                            <Button variant={block.settings?.variant as any || 'default'}>
                              {block.content}
                            </Button>
                          </div>
                        )}
                        {block.type === 'divider' && <hr />}
                        {block.type === 'spacer' && <div style={{ height: '20px' }} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NewsletterEditor;