import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { Label } from '@/shared/components/ui/label';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/components/ui/dialog';
import { 
  Mail, 
  Phone, 
  Calendar, 
  Users, 
  MessageSquare, 
  Send,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  ChevronDown,
  Edit2,
  Save,
  X,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';
import { useToast } from '@/shared/components/ui/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { ScrollArea } from '@/shared/components/ui/scroll-area';

interface PricingRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  groupSize: number;
  preferredDates: string;
  message: string;
  status: 'pending' | 'responded' | 'follow-up';
  submittedAt: string;
  respondedAt?: string;
  response?: string;
}

export const PricingRequestsManagement: React.FC = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'responded' | 'follow-up'>('all');
  const [selectedRequest, setSelectedRequest] = useState<PricingRequest | null>(null);
  const [responseText, setResponseText] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const [showTemplateSettings, setShowTemplateSettings] = useState(false);
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [expandedResponse, setExpandedResponse] = useState(false);
  
  const [pricePerPerson, setPricePerPerson] = useState(() => {
    const saved = localStorage.getItem('missionPricePerPerson');
    return saved || '450';
  });
  
  // Default template with placeholders
  const defaultTemplate = `Dear {{name}},

Thank you for your interest in our mission trips! Based on your group size of {{groupSize}} people and preferred dates of {{preferredDates}}, here is our pricing information:

**One Week Mission Trip (6 serving days, Monday-Saturday)**
- Cost per person: \${{pricePerPerson}}
- Total for your group: \${{totalPrice}}

This price includes:
- Administration fees
- Outreach and program schedule
- Kansas City Dream Center T-shirt
- Daily transportation to service sites
- Project materials and supplies

**Not included:**
- Travel to/from Kansas City
- Accommodation (we can provide recommendations)
- Meals (approximately $30/day per person)

**Payment Schedule:**
- 25% deposit due upon registration
- 50% due 60 days before trip
- Final 25% due 30 days before trip

**Group Discounts:**
- 10-14 people: 5% discount
- 15-24 people: 10% discount
- 25+ people: 15% discount

Would you like to schedule a call to discuss your specific needs and customize your trip experience?

Best regards,
Missions Team
Kansas City Dream Center`;

  const [pricingTemplate, setPricingTemplate] = useState(() => {
    const saved = localStorage.getItem('missionPricingTemplate');
    return saved || defaultTemplate;
  });

  // Mock data for pricing requests
  const [requests, setRequests] = useState<PricingRequest[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '(555) 123-4567',
      groupSize: 15,
      preferredDates: 'June 2024',
      message: 'We are a youth group from First Baptist Church interested in a week-long mission trip.',
      status: 'pending',
      submittedAt: '2024-11-15T10:30:00',
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '(555) 987-6543',
      groupSize: 8,
      preferredDates: 'July-August 2024',
      message: 'Looking for mission trip options for our small group. Flexible on dates during summer.',
      status: 'responded',
      submittedAt: '2024-11-14T15:45:00',
      respondedAt: '2024-11-14T17:30:00',
      response: 'Thank you for your interest! For a group of 8 people, our pricing is $450 per person for a one-week trip...',
    },
    {
      id: '3',
      name: 'Michael Brown',
      email: 'mbrown@church.org',
      phone: '(555) 246-8135',
      groupSize: 25,
      preferredDates: 'Spring Break 2024',
      message: 'College ministry group seeking pricing for spring break mission trip. We have 20-25 students interested.',
      status: 'follow-up',
      submittedAt: '2024-11-13T09:15:00',
      respondedAt: '2024-11-13T14:00:00',
      response: 'We sent initial pricing but they requested additional information about group discounts.',
    },
  ]);

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
          <Clock className="w-3 h-3 mr-1" /> Pending
        </Badge>;
      case 'responded':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
          <CheckCircle className="w-3 h-3 mr-1" /> Responded
        </Badge>;
      case 'follow-up':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
          <AlertCircle className="w-3 h-3 mr-1" /> Follow-up
        </Badge>;
      default:
        return null;
    }
  };

  const handleRespond = async () => {
    if (!selectedRequest || !responseText) return;
    
    setIsResponding(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update the request status
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id 
        ? { 
            ...req, 
            status: 'responded' as const, 
            response: responseText,
            respondedAt: new Date().toISOString()
          }
        : req
    ));
    
    toast({
      title: "Response Sent!",
      description: `Email sent to ${selectedRequest.email}`,
    });
    
    setIsResponding(false);
    setSelectedRequest(null);
    setResponseText('');
  };

  const generatePricingTemplate = () => {
    if (!selectedRequest) return;
    
    const price = parseInt(pricePerPerson);
    const groupSize = selectedRequest.groupSize;
    let totalPrice = groupSize * price;
    
    // Apply group discounts
    if (groupSize >= 25) {
      totalPrice = totalPrice * 0.85; // 15% discount
    } else if (groupSize >= 15) {
      totalPrice = totalPrice * 0.90; // 10% discount
    } else if (groupSize >= 10) {
      totalPrice = totalPrice * 0.95; // 5% discount
    }
    
    // Replace placeholders in template
    const personalizedTemplate = pricingTemplate
      .replace(/{{name}}/g, selectedRequest.name)
      .replace(/{{groupSize}}/g, groupSize.toString())
      .replace(/{{preferredDates}}/g, selectedRequest.preferredDates)
      .replace(/{{pricePerPerson}}/g, price.toString())
      .replace(/{{totalPrice}}/g, Math.round(totalPrice).toLocaleString());
    
    setResponseText(personalizedTemplate);
  };
  
  const saveTemplate = () => {
    localStorage.setItem('missionPricingTemplate', pricingTemplate);
    localStorage.setItem('missionPricePerPerson', pricePerPerson);
    setIsEditingTemplate(false);
    toast({
      title: "Template Saved",
      description: "Your pricing template has been updated successfully.",
    });
  };
  
  const resetTemplate = () => {
    setPricingTemplate(defaultTemplate);
    setPricePerPerson('450');
    localStorage.removeItem('missionPricingTemplate');
    localStorage.removeItem('missionPricePerPerson');
    toast({
      title: "Template Reset",
      description: "The pricing template has been reset to default.",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Mission Trip Pricing Requests</h2>
        <p className="text-gray-600">Manage and respond to mission trip pricing inquiries</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requests.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter(r => r.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Responded</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter(r => r.status === 'responded').length}
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Follow-up</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter(r => r.status === 'follow-up').length}
            </div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Pricing Requests</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowTemplateSettings(true)}
                title="Manage pricing template"
              >
                <Settings className="h-4 w-4 mr-2" />
                Template Settings
              </Button>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Filter className="h-4 w-4 mr-2" />
                    {statusFilter === 'all' ? 'All Status' : statusFilter}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                    All Status
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('pending')}>
                    Pending
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('responded')}>
                    Responded
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('follow-up')}>
                    Follow-up
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Group Size</TableHead>
                <TableHead>Preferred Dates</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.name}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Mail className="h-3 w-3" />
                        {request.email}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {request.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {request.groupSize}
                    </div>
                  </TableCell>
                  <TableCell>{request.preferredDates}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(request.submittedAt)}
                  </TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => setSelectedRequest(request)}
                    >
                      {request.status === 'pending' ? 'Respond' : 'View'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Response Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedRequest?.status === 'pending' ? 'Respond to Pricing Request' : 'Pricing Request Details'}
            </DialogTitle>
            <DialogDescription>
              Request from {selectedRequest?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              {/* Request Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs text-muted-foreground">Name</Label>
                  <p className="font-medium">{selectedRequest.name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedRequest.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <p className="font-medium">{selectedRequest.phone}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Group Size</Label>
                  <p className="font-medium">{selectedRequest.groupSize} people</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Preferred Dates</Label>
                  <p className="font-medium">{selectedRequest.preferredDates}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                </div>
              </div>
              
              {/* Original Message */}
              <div>
                <Label>Original Message</Label>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm">{selectedRequest.message}</p>
                </div>
              </div>
              
              {/* Previous Response (if exists) */}
              {selectedRequest.response && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Previous Response</Label>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setExpandedResponse(!expandedResponse)}
                    >
                      {expandedResponse ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-1" />
                          Collapse
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-1" />
                          Expand
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <ScrollArea className={expandedResponse ? "h-96" : "h-32"}>
                      <p className="text-sm whitespace-pre-wrap pr-4">{selectedRequest.response}</p>
                    </ScrollArea>
                    {selectedRequest.respondedAt && (
                      <p className="text-xs text-muted-foreground mt-2 border-t pt-2">
                        Sent on {formatDate(selectedRequest.respondedAt)}
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Response Form (for pending requests) */}
              {selectedRequest.status === 'pending' && (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label htmlFor="response">Response Email</Label>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={generatePricingTemplate}
                      >
                        Use Template
                      </Button>
                    </div>
                    <Textarea
                      id="response"
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      rows={12}
                      placeholder="Type your response here..."
                      className="font-mono text-sm"
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleRespond}
                      disabled={!responseText || isResponding}
                    >
                      {isResponding ? (
                        <>Sending...</>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Response
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Template Settings Dialog */}
      <Dialog open={showTemplateSettings} onOpenChange={setShowTemplateSettings}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Pricing Template Settings</DialogTitle>
            <DialogDescription>
              Customize your mission trip pricing email template. Use placeholders like {'{{name}}'}, {'{{groupSize}}'}, {'{{preferredDates}}'}, {'{{pricePerPerson}}'}, and {'{{totalPrice}}'}.
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="template" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="template">Email Template</TabsTrigger>
              <TabsTrigger value="pricing">Pricing Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="template" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Email Template</Label>
                  <div className="flex gap-2">
                    {!isEditingTemplate ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEditingTemplate(true)}
                      >
                        <Edit2 className="h-4 w-4 mr-1" />
                        Edit Template
                      </Button>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setPricingTemplate(localStorage.getItem('missionPricingTemplate') || defaultTemplate);
                            setIsEditingTemplate(false);
                          }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={saveTemplate}
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save Changes
                        </Button>
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={resetTemplate}
                    >
                      Reset to Default
                    </Button>
                  </div>
                </div>
                
                <ScrollArea className="h-96 border rounded-lg">
                  {isEditingTemplate ? (
                    <Textarea
                      value={pricingTemplate}
                      onChange={(e) => setPricingTemplate(e.target.value)}
                      className="min-h-[380px] font-mono text-sm border-0 focus-visible:ring-0"
                      placeholder="Enter your template..."
                    />
                  ) : (
                    <div className="p-4">
                      <pre className="text-sm whitespace-pre-wrap font-mono">{pricingTemplate}</pre>
                    </div>
                  )}
                </ScrollArea>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium mb-2">Available Placeholders:</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <code className="bg-gray-100 px-2 py-1 rounded">{'{{name}}'} - Requester's name</code>
                    <code className="bg-gray-100 px-2 py-1 rounded">{'{{groupSize}}'} - Group size</code>
                    <code className="bg-gray-100 px-2 py-1 rounded">{'{{preferredDates}}'} - Preferred dates</code>
                    <code className="bg-gray-100 px-2 py-1 rounded">{'{{pricePerPerson}}'} - Price per person</code>
                    <code className="bg-gray-100 px-2 py-1 rounded">{'{{totalPrice}}'} - Total calculated price</code>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="pricing" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="pricePerPerson">Base Price Per Person ($)</Label>
                  <Input
                    id="pricePerPerson"
                    type="number"
                    value={pricePerPerson}
                    onChange={(e) => setPricePerPerson(e.target.value)}
                    className="mt-2"
                    min="0"
                    step="10"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    This is the base price before any group discounts are applied.
                  </p>
                </div>
                
                <div>
                  <Label>Group Discount Tiers</Label>
                  <div className="mt-2 space-y-2 bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span>10-14 people:</span>
                      <Badge variant="secondary">5% discount</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>15-24 people:</span>
                      <Badge variant="secondary">10% discount</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>25+ people:</span>
                      <Badge variant="secondary">15% discount</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    These discounts are automatically applied when generating pricing emails.
                  </p>
                </div>
                
                <div className="pt-4 border-t">
                  <Button onClick={saveTemplate} className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    Save Pricing Settings
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};