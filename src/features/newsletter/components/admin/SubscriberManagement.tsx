import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import {
  Plus,
  Upload,
  Download,
  Filter,
  Search,
  MoreHorizontal,
  UserPlus,
  UserMinus,
  Users,
  Mail,
  Calendar,
  Tag,
  Settings,
  Trash2,
  Edit,
} from 'lucide-react';
import { Subscriber, SubscriberSegment } from '../../types';
import { useSubscribers, useAddSubscriber, useDeleteSubscriber, useBulkDeleteSubscribers, useBulkUnsubscribe, useBulkResubscribe, useImportSubscribers, useExportSubscribers, useSegments } from '../../hooks/useSubscribers';
import { format } from 'date-fns';
import { useToast } from '@/shared/hooks/use-toast';

const SubscriberManagement: React.FC = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [segments, setSegments] = useState<SubscriberSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSubscribers, setSelectedSubscribers] = useState<string[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showSegmentDialog, setShowSegmentDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('subscribers');
  const { toast } = useToast();

  const [newSubscriber, setNewSubscriber] = useState({
    email: '',
    firstName: '',
    lastName: '',
    tags: [],
  });

  const [newSegment, setNewSegment] = useState({
    name: '',
    description: '',
    conditions: [],
  });

  useEffect(() => {
    loadSubscribers();
    loadSegments();
  }, []);

  const loadSubscribers = async () => {
    try {
      setLoading(true);
      const data = await newsletterService.getSubscribers();
      setSubscribers(data);
    } catch (error) {
      console.error('Error loading subscribers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load subscribers',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSegments = async () => {
    try {
      const data = await newsletterService.getSegments();
      setSegments(data);
    } catch (error) {
      console.error('Error loading segments:', error);
    }
  };

  const handleAddSubscriber = async () => {
    try {
      await newsletterService.addSubscriber(newSubscriber);
      await loadSubscribers();
      setShowAddDialog(false);
      setNewSubscriber({ email: '', firstName: '', lastName: '', tags: [] });
      toast({
        title: 'Success',
        description: 'Subscriber added successfully',
      });
    } catch (error) {
      console.error('Error adding subscriber:', error);
      toast({
        title: 'Error',
        description: 'Failed to add subscriber',
        variant: 'destructive',
      });
    }
  };

  const handleImport = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      await newsletterService.importSubscribers(formData);
      await loadSubscribers();
      setShowImportDialog(false);
      toast({
        title: 'Success',
        description: 'Subscribers imported successfully',
      });
    } catch (error) {
      console.error('Error importing subscribers:', error);
      toast({
        title: 'Error',
        description: 'Failed to import subscribers',
        variant: 'destructive',
      });
    }
  };

  const handleExport = async () => {
    try {
      const data = await newsletterService.exportSubscribers();
      const blob = new Blob([data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `subscribers-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast({
        title: 'Success',
        description: 'Subscribers exported successfully',
      });
    } catch (error) {
      console.error('Error exporting subscribers:', error);
      toast({
        title: 'Error',
        description: 'Failed to export subscribers',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    if (confirm('Are you sure you want to delete this subscriber?')) {
      try {
        await newsletterService.deleteSubscriber(id);
        await loadSubscribers();
        toast({
          title: 'Success',
          description: 'Subscriber deleted successfully',
        });
      } catch (error) {
        console.error('Error deleting subscriber:', error);
        toast({
          title: 'Error',
          description: 'Failed to delete subscriber',
          variant: 'destructive',
        });
      }
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedSubscribers.length === 0) {
      toast({
        title: 'No Selection',
        description: 'Please select subscribers first',
        variant: 'destructive',
      });
      return;
    }

    try {
      switch (action) {
        case 'delete':
          if (confirm(`Are you sure you want to delete ${selectedSubscribers.length} subscribers?`)) {
            await newsletterService.bulkDeleteSubscribers(selectedSubscribers);
            await loadSubscribers();
            setSelectedSubscribers([]);
            toast({
              title: 'Success',
              description: 'Subscribers deleted successfully',
            });
          }
          break;
        case 'unsubscribe':
          await newsletterService.bulkUnsubscribe(selectedSubscribers);
          await loadSubscribers();
          setSelectedSubscribers([]);
          toast({
            title: 'Success',
            description: 'Subscribers unsubscribed successfully',
          });
          break;
        case 'resubscribe':
          await newsletterService.bulkResubscribe(selectedSubscribers);
          await loadSubscribers();
          setSelectedSubscribers([]);
          toast({
            title: 'Success',
            description: 'Subscribers resubscribed successfully',
          });
          break;
      }
    } catch (error) {
      console.error(`Error performing bulk ${action}:`, error);
      toast({
        title: 'Error',
        description: `Failed to ${action} subscribers`,
        variant: 'destructive',
      });
    }
  };

  const handleCreateSegment = async () => {
    try {
      await newsletterService.createSegment(newSegment);
      await loadSegments();
      setShowSegmentDialog(false);
      setNewSegment({ name: '', description: '', conditions: [] });
      toast({
        title: 'Success',
        description: 'Segment created successfully',
      });
    } catch (error) {
      console.error('Error creating segment:', error);
      toast({
        title: 'Error',
        description: 'Failed to create segment',
        variant: 'destructive',
      });
    }
  };

  const filteredSubscribers = subscribers.filter(subscriber => {
    const matchesSearch = 
      subscriber.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscriber.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscriber.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || subscriber.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: subscribers.length,
    active: subscribers.filter(s => s.status === 'subscribed').length,
    unsubscribed: subscribers.filter(s => s.status === 'unsubscribed').length,
    cleaned: subscribers.filter(s => s.status === 'cleaned').length,
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      subscribed: 'default',
      unsubscribed: 'secondary',
      cleaned: 'destructive',
      pending: 'secondary',
    };

    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unsubscribed</CardTitle>
            <UserMinus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unsubscribed.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Segments</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{segments.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
          <TabsTrigger value="segments">Segments</TabsTrigger>
        </TabsList>

        <TabsContent value="subscribers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Subscribers</CardTitle>
                  <CardDescription>Manage your newsletter subscribers</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Subscriber
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Subscriber</DialogTitle>
                        <DialogDescription>
                          Add a new subscriber to your mailing list
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newSubscriber.email}
                            onChange={(e) => setNewSubscriber(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="subscriber@example.com"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                              id="firstName"
                              value={newSubscriber.firstName}
                              onChange={(e) => setNewSubscriber(prev => ({ ...prev, firstName: e.target.value }))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                              id="lastName"
                              value={newSubscriber.lastName}
                              onChange={(e) => setNewSubscriber(prev => ({ ...prev, lastName: e.target.value }))}
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddSubscriber}>Add Subscriber</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Import
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Import Subscribers</DialogTitle>
                        <DialogDescription>
                          Upload a CSV file to import subscribers
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="border-2 border-dashed rounded-lg p-8 text-center">
                          <Input
                            type="file"
                            accept=".csv"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImport(file);
                            }}
                          />
                          <p className="text-sm text-muted-foreground mt-2">
                            CSV should include email, firstName, lastName columns
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="outline" onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search subscribers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8 w-[250px]"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="subscribed">Subscribed</SelectItem>
                        <SelectItem value="unsubscribed">Unsubscribed</SelectItem>
                        <SelectItem value="cleaned">Cleaned</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedSubscribers.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {selectedSubscribers.length} selected
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            Bulk Actions
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleBulkAction('unsubscribe')}>
                            Unsubscribe
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleBulkAction('resubscribe')}>
                            Resubscribe
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleBulkAction('delete')}
                            className="text-red-600"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </div>

                {loading ? (
                  <div className="text-center py-8">Loading subscribers...</div>
                ) : filteredSubscribers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No subscribers found matching your filters'
                      : 'No subscribers yet. Add your first subscriber!'}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">
                          <Checkbox
                            checked={selectedSubscribers.length === filteredSubscribers.length}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedSubscribers(filteredSubscribers.map(s => s.id));
                              } else {
                                setSelectedSubscribers([]);
                              }
                            }}
                          />
                        </TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Subscribed</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubscribers.map((subscriber) => (
                        <TableRow key={subscriber.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedSubscribers.includes(subscriber.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedSubscribers(prev => [...prev, subscriber.id]);
                                } else {
                                  setSelectedSubscribers(prev => prev.filter(id => id !== subscriber.id));
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{subscriber.email}</TableCell>
                          <TableCell>
                            {subscriber.firstName} {subscriber.lastName}
                          </TableCell>
                          <TableCell>{getStatusBadge(subscriber.status)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {subscriber.tags?.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {subscriber.tags && subscriber.tags.length > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{subscriber.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {subscriber.subscribedAt 
                              ? format(new Date(subscriber.subscribedAt), 'MMM dd, yyyy')
                              : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Mail className="mr-2 h-4 w-4" />
                                  Send Email
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteSubscriber(subscriber.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Segments</CardTitle>
                  <CardDescription>Create targeted subscriber groups</CardDescription>
                </div>
                <Dialog open={showSegmentDialog} onOpenChange={setShowSegmentDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Segment
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Segment</DialogTitle>
                      <DialogDescription>
                        Create a new segment to target specific subscribers
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="segmentName">Segment Name</Label>
                        <Input
                          id="segmentName"
                          value={newSegment.name}
                          onChange={(e) => setNewSegment(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g., Active Donors"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="segmentDescription">Description</Label>
                        <Input
                          id="segmentDescription"
                          value={newSegment.description}
                          onChange={(e) => setNewSegment(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe this segment"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowSegmentDialog(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateSegment}>Create Segment</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {segments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No segments yet. Create your first segment!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {segments.map((segment) => (
                    <Card key={segment.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{segment.name}</CardTitle>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>View Subscribers</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <CardDescription>{segment.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Subscribers</span>
                          <span className="font-medium">{segment.subscriberCount || 0}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SubscriberManagement;