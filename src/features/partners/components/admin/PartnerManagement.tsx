import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Switch } from '@/shared/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/components/ui/alert-dialog';
import { Badge } from '@/shared/components/ui/badge';
import { useToast } from '@/shared/components/ui/use-toast';
import { partnerRepository } from '../../data/repo.current';
import { Partner, PartnerFormData, PARTNER_TYPES } from '../../types';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Upload, 
  ExternalLink, 
  Loader2, 
  Building2,
  GripVertical,
  Eye,
  EyeOff,
  Globe,
  Mail,
  Phone,
  Calendar,
  User,
  MessageSquare,
  Clock,
  CheckCircle,
  Send,
  Search,
  Filter,
  ChevronDown
} from 'lucide-react';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { ScrollArea } from '@/shared/components/ui/scroll-area';

interface PartnershipRequest {
  id: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone: string;
  partnershipType: string;
  message: string;
  status: 'pending' | 'contacted' | 'approved' | 'declined' | 'pending-details';
  submittedAt: string;
  respondedAt?: string;
  response?: string;
  notes?: string;
  logoRequested?: boolean;
  partnerDetails?: {
    description?: string;
    website?: string;
    logo?: string;
  };
}

export default function PartnerManagement() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [formData, setFormData] = useState<PartnerFormData>({
    name: '',
    description: '',
    logo: '',
    website: '',
    partnerType: 'corporate',
    isActive: true,
    displayOrder: 0,
    contactName: '',
    contactEmail: '',
    contactPhone: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  // Partnership Requests State
  const [requests, setRequests] = useState<PartnershipRequest[]>([
    {
      id: '1',
      organizationName: 'Tech Solutions Inc.',
      contactName: 'Jane Smith',
      email: 'jane@techsolutions.com',
      phone: '(555) 123-4567',
      partnershipType: 'event-sponsorship',
      message: 'We are interested in sponsoring your annual gala event and would like to discuss sponsorship tiers.',
      status: 'pending',
      submittedAt: '2024-11-18T10:30:00',
    },
    {
      id: '2',
      organizationName: 'Local Bank',
      contactName: 'John Davis',
      email: 'jdavis@localbank.com',
      phone: '(555) 987-6543',
      partnershipType: 'employee-volunteering',
      message: 'Our employees would like to participate in volunteer opportunities. We have about 50 employees interested.',
      status: 'contacted',
      submittedAt: '2024-11-17T14:20:00',
      respondedAt: '2024-11-17T16:00:00',
      response: 'Thank you for your interest! We have several volunteer opportunities available...',
    },
    {
      id: '3',
      organizationName: 'Retail Store Chain',
      contactName: 'Sarah Johnson',
      email: 'sarah@retailchain.com',
      phone: '(555) 246-8135',
      partnershipType: 'food-drive',
      message: 'We would like to host food drive collection boxes at our 10 local stores.',
      status: 'approved',
      submittedAt: '2024-11-15T09:00:00',
      respondedAt: '2024-11-16T11:00:00',
      response: 'Wonderful! We approve your partnership request for the food drive initiative.',
    },
  ]);
  const [selectedRequest, setSelectedRequest] = useState<PartnershipRequest | null>(null);
  const [responseText, setResponseText] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'contacted' | 'approved' | 'declined' | 'pending-details'>('all');
  const [activeTab, setActiveTab] = useState('partners');
  const [showPartnerDetailsForm, setShowPartnerDetailsForm] = useState(false);
  const [editingRequestForPartner, setEditingRequestForPartner] = useState<PartnershipRequest | null>(null);
  const [partnerDetailsForm, setPartnerDetailsForm] = useState({
    description: '',
    website: '',
    logo: ''
  });

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      setLoading(true);
      const data = await partnerRepository.list();
      setPartners(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load partners',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (partner?: Partner) => {
    if (partner) {
      setEditingPartner(partner);
      setFormData({
        name: partner.name,
        description: partner.description,
        logo: partner.logo || '',
        website: partner.website || '',
        partnerType: partner.partnerType || 'corporate',
        isActive: partner.isActive,
        displayOrder: partner.displayOrder || 0,
        contactName: partner.contactName || '',
        contactEmail: partner.contactEmail || '',
        contactPhone: partner.contactPhone || '',
        partnershipStartDate: partner.partnershipStartDate,
        partnershipEndDate: partner.partnershipEndDate,
        notes: partner.notes || '',
      });
    } else {
      setEditingPartner(null);
      setFormData({
        name: '',
        description: '',
        logo: '',
        website: '',
        partnerType: 'corporate',
        isActive: true,
        displayOrder: partners.length,
        contactName: '',
        contactEmail: '',
        contactPhone: '',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPartner(null);
    setFormData({
      name: '',
      description: '',
      logo: '',
      website: '',
      partnerType: 'corporate',
      isActive: true,
      displayOrder: 0,
      contactName: '',
      contactEmail: '',
      contactPhone: '',
    });
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please upload an image smaller than 5MB',
        variant: 'destructive',
      });
      return;
    }

    try {
      setUploadingLogo(true);
      // TODO: Implement file upload
      const logoUrl = URL.createObjectURL(file);
      setFormData({ ...formData, logo: logoUrl });
      toast({
        title: 'Success',
        description: 'Logo uploaded successfully',
      });
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: 'Failed to upload logo',
        variant: 'destructive',
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.description) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingPartner) {
        await partnerRepository.update(editingPartner.id, formData);
        toast({
          title: 'Success',
          description: 'Partner updated successfully',
        });
      } else {
        await partnerRepository.create(formData);
        toast({
          title: 'Success',
          description: 'Partner added successfully',
        });
      }
      handleCloseDialog();
      loadPartners();
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${editingPartner ? 'update' : 'add'} partner`,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!partnerToDelete) return;

    try {
      await partnerRepository.delete(partnerToDelete.id);
      toast({
        title: 'Success',
        description: 'Partner deleted successfully',
      });
      setDeleteDialogOpen(false);
      setPartnerToDelete(null);
      loadPartners();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete partner',
        variant: 'destructive',
      });
    }
  };

  const handleToggleActive = async (partner: Partner) => {
    try {
      await partnerService.updatePartner(partner.id, { isActive: !partner.isActive });
      loadPartners();
      toast({
        title: 'Success',
        description: `Partner ${partner.isActive ? 'deactivated' : 'activated'} successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update partner status',
        variant: 'destructive',
      });
    }
  };

  // Partnership Request Functions
  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.organizationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
      case 'contacted':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
          <MessageSquare className="w-3 h-3 mr-1" /> Contacted
        </Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
          <CheckCircle className="w-3 h-3 mr-1" /> Approved
        </Badge>;
      case 'pending-details':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
          <Upload className="w-3 h-3 mr-1" /> Awaiting Details
        </Badge>;
      case 'declined':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
          <X className="w-3 h-3 mr-1" /> Declined
        </Badge>;
      default:
        return null;
    }
  };

  const getPartnershipTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'event-sponsorship': 'Event Sponsorship',
      'employee-volunteering': 'Employee Volunteering',
      'food-drive': 'Food Drive',
      'monetary-donation': 'Monetary Donation',
      'in-kind-donation': 'In-Kind Donation',
      'other': 'Other',
    };
    return types[type] || type;
  };

  const handleRespondToRequest = async () => {
    if (!selectedRequest || !responseText) return;
    
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id 
        ? { 
            ...req, 
            status: 'contacted' as const,
            response: responseText,
            notes: requestNotes,
            respondedAt: new Date().toISOString()
          }
        : req
    ));
    
    toast({
      title: "Response Sent!",
      description: `Email sent to ${selectedRequest.email}`,
    });
    
    setSelectedRequest(null);
    setResponseText('');
    setRequestNotes('');
  };

  const handleUpdateRequestStatus = (requestId: string, newStatus: PartnershipRequest['status']) => {
    // If approving, change to pending-details instead
    if (newStatus === 'approved') {
      setRequests(prev => prev.map(req => 
        req.id === requestId 
          ? { ...req, status: 'pending-details', logoRequested: true }
          : req
      ));
      
      // Send email requesting logo and details
      toast({
        title: "Partnership Approved!",
        description: "Email sent requesting logo and company details",
      });
    } else {
      setRequests(prev => prev.map(req => 
        req.id === requestId 
          ? { ...req, status: newStatus }
          : req
      ));
      
      toast({
        title: "Status Updated",
        description: `Request status changed to ${newStatus}`,
      });
    }
  };

  const handleConvertToPartner = async (request: PartnershipRequest) => {
    if (!request.partnerDetails) return;
    
    try {
      // Create the partner from the approved request
      const newPartner: PartnerFormData = {
        name: request.organizationName,
        description: request.partnerDetails.description || '',
        logo: request.partnerDetails.logo || '',
        website: request.partnerDetails.website || '',
        partnerType: request.partnershipType as any || 'corporate',
        isActive: true,
        displayOrder: partners.length,
        contactName: request.contactName,
        contactEmail: request.email,
        contactPhone: request.phone,
        partnershipStartDate: new Date(),
      };
      
      await partnerService.createPartner(newPartner);
      
      // Update request status to approved
      setRequests(prev => prev.map(req => 
        req.id === request.id 
          ? { ...req, status: 'approved' }
          : req
      ));
      
      // Reload partners
      loadPartners();
      
      toast({
        title: "Partner Added!",
        description: `${request.organizationName} has been added as a partner`,
      });
      
      setShowPartnerDetailsForm(false);
      setEditingRequestForPartner(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create partner",
        variant: "destructive",
      });
    }
  };

  const handleSavePartnerDetails = (requestId: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { 
            ...req, 
            partnerDetails: { ...partnerDetailsForm }
          }
        : req
    ));
    
    const request = requests.find(r => r.id === requestId);
    if (request) {
      handleConvertToPartner({
        ...request,
        partnerDetails: partnerDetailsForm
      });
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Partner Management</h2>
        <p className="text-muted-foreground">
          Manage partners and review partnership requests
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="partners" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Current Partners
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Partnership Requests
            {requests.filter(r => r.status === 'pending').length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {requests.filter(r => r.status === 'pending').length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="partners" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Current Partners</h3>
              <p className="text-sm text-muted-foreground">
                Manage your organization's partners and sponsors
              </p>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Partner
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {partners.map((partner) => (
          <Card key={partner.id} className="relative overflow-hidden">
            <div className="absolute top-2 right-2 z-10">
              <Badge variant={partner.isActive ? 'default' : 'secondary'}>
                {partner.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            
            {partner.logo && (
              <div className="h-48 bg-gray-50 flex items-center justify-center p-4">
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
            
            <CardHeader className={!partner.logo ? 'pt-12' : ''}>
              <CardTitle className="flex items-center gap-2">
                {!partner.logo && <Building2 className="h-5 w-5 text-muted-foreground" />}
                {partner.name}
              </CardTitle>
              {partner.partnerType && (
                <Badge variant="outline" className="w-fit">
                  {PARTNER_TYPES.find(t => t.value === partner.partnerType)?.label}
                </Badge>
              )}
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-3">
                {partner.description}
              </p>
              
              <div className="space-y-2 text-sm">
                {partner.website && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="h-3 w-3" />
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline truncate"
                    >
                      {partner.website}
                    </a>
                  </div>
                )}
                
                {partner.contactName && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{partner.contactName}</span>
                  </div>
                )}
                
                {partner.contactEmail && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    <span className="truncate">{partner.contactEmail}</span>
                  </div>
                )}
                
                {partner.contactPhone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3 w-3" />
                    <span>{partner.contactPhone}</span>
                  </div>
                )}
                
                {partner.partnershipStartDate && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>Since {format(new Date(partner.partnershipStartDate), 'MMM yyyy')}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggleActive(partner)}
                >
                  {partner.isActive ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-1" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-1" />
                      Activate
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleOpenDialog(partner)}
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPartnerToDelete(partner);
                    setDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

          {partners.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Partners Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add your first partner to showcase your collaborations
                </p>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Partner
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="requests" className="space-y-6">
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
                <CardTitle className="text-sm font-medium">Contacted</CardTitle>
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {requests.filter(r => r.status === 'contacted').length}
                </div>
                <p className="text-xs text-muted-foreground">In discussion</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Awaiting Details</CardTitle>
                <Upload className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {requests.filter(r => r.status === 'pending-details').length}
                </div>
                <p className="text-xs text-muted-foreground">Need logo & info</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {requests.filter(r => r.status === 'approved').length}
                </div>
                <p className="text-xs text-muted-foreground">Partnerships formed</p>
              </CardContent>
            </Card>
          </div>

          {/* Requests Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Partnership Requests</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search requests..."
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
                      <DropdownMenuItem onClick={() => setStatusFilter('contacted')}>
                        Contacted
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter('approved')}>
                        Approved
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatusFilter('declined')}>
                        Declined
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
                    <TableHead>Organization</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.organizationName}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">{request.contactName}</div>
                          <div className="text-xs text-muted-foreground">{request.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getPartnershipTypeLabel(request.partnershipType)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(request.submittedAt)}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {request.status === 'pending-details' ? (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => {
                                setEditingRequestForPartner(request);
                                setPartnerDetailsForm({
                                  description: request.partnerDetails?.description || '',
                                  website: request.partnerDetails?.website || '',
                                  logo: request.partnerDetails?.logo || ''
                                });
                                setShowPartnerDetailsForm(true);
                              }}
                            >
                              <Upload className="h-3 w-3 mr-1" />
                              Add Details
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedRequest(request);
                                setResponseText('');
                                setRequestNotes(request.notes || '');
                              }}
                            >
                              View
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="ghost">
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              {request.status !== 'pending-details' && request.status !== 'approved' && (
                                <>
                                  <DropdownMenuItem 
                                    onClick={() => handleUpdateRequestStatus(request.id, 'contacted')}
                                  >
                                    Mark as Contacted
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleUpdateRequestStatus(request.id, 'approved')}
                                  >
                                    Approve Partnership
                                  </DropdownMenuItem>
                                </>
                              )}
                              {request.status === 'pending-details' && (
                                <DropdownMenuItem 
                                  onClick={() => {
                                    // Send reminder email
                                    toast({
                                      title: "Reminder Sent",
                                      description: "Logo request reminder sent to partner",
                                    });
                                  }}
                                >
                                  Send Reminder
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem 
                                onClick={() => handleUpdateRequestStatus(request.id, 'declined')}
                              >
                                Decline Request
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPartner ? 'Edit Partner' : 'Add New Partner'}
            </DialogTitle>
            <DialogDescription>
              {editingPartner ? 'Update partner information' : 'Add a new partner to your organization'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="partner-name">Partner Name *</Label>
                <Input
                  id="partner-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter partner name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="partner-type">Partner Type</Label>
                <Select
                  value={formData.partnerType}
                  onValueChange={(value: any) => setFormData({ ...formData, partnerType: value })}
                >
                  <SelectTrigger id="partner-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PARTNER_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="partner-description">Description *</Label>
              <Textarea
                id="partner-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the partnership..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="partner-logo">Logo</Label>
              <div className="flex items-center gap-4">
                {formData.logo && (
                  <div className="h-20 w-20 border rounded overflow-hidden">
                    <img
                      src={formData.logo}
                      alt="Partner logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingLogo}
                  >
                    {uploadingLogo ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    Max size: 5MB. Formats: JPG, PNG, GIF
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="partner-website">Website</Label>
              <Input
                id="partner-website"
                type="url"
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://www.partner.com"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Contact Name</Label>
                <Input
                  id="contact-name"
                  value={formData.contactName || ''}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-email">Contact Email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={formData.contactEmail || ''}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  placeholder="contact@partner.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-phone">Contact Phone</Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  value={formData.contactPhone || ''}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Partnership Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={formData.partnershipStartDate ? format(new Date(formData.partnershipStartDate), 'yyyy-MM-dd') : ''}
                  onChange={(e) => setFormData({ ...formData, partnershipStartDate: e.target.value ? new Date(e.target.value) : undefined })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">Partnership End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={formData.partnershipEndDate ? format(new Date(formData.partnershipEndDate), 'yyyy-MM-dd') : ''}
                  onChange={(e) => setFormData({ ...formData, partnershipEndDate: e.target.value ? new Date(e.target.value) : undefined })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="partner-notes">Internal Notes</Label>
              <Textarea
                id="partner-notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any additional notes about this partnership..."
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="partner-active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="partner-active">Active Partner</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingPartner ? 'Update Partner' : 'Add Partner'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Partner</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{partnerToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPartnerToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Partnership Request Detail Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Partnership Request Details</DialogTitle>
            <DialogDescription>
              Review and respond to partnership request from {selectedRequest?.organizationName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              {/* Request Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs text-muted-foreground">Organization</Label>
                  <p className="font-medium">{selectedRequest.organizationName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Contact Name</Label>
                  <p className="font-medium">{selectedRequest.contactName}</p>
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
                  <Label className="text-xs text-muted-foreground">Partnership Type</Label>
                  <Badge variant="outline" className="mt-1">
                    {getPartnershipTypeLabel(selectedRequest.partnershipType)}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-muted-foreground">Submitted</Label>
                  <p className="font-medium">{formatDate(selectedRequest.submittedAt)}</p>
                </div>
              </div>
              
              {/* Original Message */}
              <div>
                <Label>Message from Organization</Label>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm">{selectedRequest.message}</p>
                </div>
              </div>
              
              {/* Previous Response (if exists) */}
              {selectedRequest.response && (
                <div>
                  <Label>Previous Response</Label>
                  <ScrollArea className="h-32 mt-2 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedRequest.response}</p>
                  </ScrollArea>
                  {selectedRequest.respondedAt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Responded on {formatDate(selectedRequest.respondedAt)}
                    </p>
                  )}
                </div>
              )}
              
              {/* Internal Notes */}
              <div>
                <Label htmlFor="request-notes">Internal Notes</Label>
                <Textarea
                  id="request-notes"
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="Add internal notes about this request..."
                  rows={3}
                  className="mt-2"
                />
              </div>
              
              {/* Response Form (if not yet approved/declined) */}
              {selectedRequest.status !== 'approved' && selectedRequest.status !== 'declined' && (
                <div>
                  <Label htmlFor="response">Response Email</Label>
                  <Textarea
                    id="response"
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows={6}
                    placeholder="Type your response to the organization..."
                    className="mt-2"
                  />
                </div>
              )}
              
              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                  Close
                </Button>
                {selectedRequest.status === 'pending' && (
                  <>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        handleUpdateRequestStatus(selectedRequest.id, 'declined');
                        setSelectedRequest(null);
                      }}
                    >
                      Decline
                    </Button>
                    <Button 
                      onClick={handleRespondToRequest}
                      disabled={!responseText}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send Response
                    </Button>
                    <Button 
                      variant="default"
                      onClick={() => {
                        handleUpdateRequestStatus(selectedRequest.id, 'approved');
                        setSelectedRequest(null);
                      }}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve Partnership
                    </Button>
                  </>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Partner Details Form Dialog */}
      <Dialog open={showPartnerDetailsForm} onOpenChange={setShowPartnerDetailsForm}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Partner Information</DialogTitle>
            <DialogDescription>
              Add logo and company details for {editingRequestForPartner?.organizationName}
            </DialogDescription>
          </DialogHeader>
          
          {editingRequestForPartner && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs text-muted-foreground">Organization</Label>
                  <p className="font-medium">{editingRequestForPartner.organizationName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Contact</Label>
                  <p className="font-medium">{editingRequestForPartner.contactName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="font-medium">{editingRequestForPartner.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <p className="font-medium">{editingRequestForPartner.phone}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="partner-logo-url">Logo URL *</Label>
                <Input
                  id="partner-logo-url"
                  value={partnerDetailsForm.logo}
                  onChange={(e) => setPartnerDetailsForm({ ...partnerDetailsForm, logo: e.target.value })}
                  placeholder="https://example.com/logo.png"
                />
                {partnerDetailsForm.logo && (
                  <div className="mt-2 p-4 border rounded-lg bg-gray-50">
                    <img 
                      src={partnerDetailsForm.logo} 
                      alt="Partner logo preview" 
                      className="max-h-32 max-w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Provide a URL to the partner's logo image
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="partner-description">Company Description *</Label>
                <Textarea
                  id="partner-description"
                  value={partnerDetailsForm.description}
                  onChange={(e) => setPartnerDetailsForm({ ...partnerDetailsForm, description: e.target.value })}
                  placeholder="Brief description of the partner organization..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="partner-website">Website</Label>
                <Input
                  id="partner-website"
                  type="url"
                  value={partnerDetailsForm.website}
                  onChange={(e) => setPartnerDetailsForm({ ...partnerDetailsForm, website: e.target.value })}
                  placeholder="https://www.partner.com"
                />
              </div>
              
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowPartnerDetailsForm(false);
                    setEditingRequestForPartner(null);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={() => handleSavePartnerDetails(editingRequestForPartner.id)}
                  disabled={!partnerDetailsForm.logo || !partnerDetailsForm.description}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Create Partner
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}