import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { 
  Shield, AlertCircle, Clock, Download, Upload, Send, 
  Search, Filter, FileText, CheckCircle, XCircle 
} from 'lucide-react';
import { format, addDays, isAfter, isBefore } from 'date-fns';

interface WaiverRecord {
  id: string;
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
  type: 'adult' | 'minor' | 'household';
  status: 'active' | 'expired' | 'pending' | 'rejected';
  signedDate?: string;
  expirationDate?: string;
  documentUrl?: string;
  parentGuardian?: string;
  householdMembers?: string[];
  notes?: string;
}

export const WaiverManagement: React.FC = () => {
  const [waivers, setWaivers] = useState<WaiverRecord[]>([]);
  const [filteredWaivers, setFilteredWaivers] = useState<WaiverRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchWaivers();
  }, []);

  useEffect(() => {
    filterWaivers();
  }, [searchTerm, statusFilter, activeTab, waivers]);

  const fetchWaivers = async () => {
    setLoading(true);
    try {
      // Mock data - will be replaced with actual API call
      const mockWaivers: WaiverRecord[] = [
        {
          id: '1',
          volunteerId: '1',
          volunteerName: 'John Doe',
          volunteerEmail: 'john.doe@example.com',
          type: 'household',
          status: 'active',
          signedDate: '2024-01-15',
          expirationDate: '2025-01-15',
          documentUrl: 'waiver_john_doe_2024.pdf',
          householdMembers: ['Jane Doe', 'Emily Doe', 'Michael Doe'],
        },
        {
          id: '2',
          volunteerId: '2',
          volunteerName: 'Jane Smith',
          volunteerEmail: 'jane.smith@example.com',
          type: 'adult',
          status: 'expired',
          signedDate: '2023-12-31',
          expirationDate: '2024-12-31',
          documentUrl: 'waiver_jane_smith_2023.pdf',
        },
        {
          id: '3',
          volunteerId: '3',
          volunteerName: 'Mike Johnson',
          volunteerEmail: 'mike.j@example.com',
          type: 'adult',
          status: 'pending',
          notes: 'Sent waiver form on 01/18/2025',
        },
        {
          id: '4',
          volunteerId: '4',
          volunteerName: 'Sarah Williams',
          volunteerEmail: 'sarah.w@example.com',
          type: 'adult',
          status: 'active',
          signedDate: '2024-06-30',
          expirationDate: '2025-06-30',
          documentUrl: 'waiver_sarah_williams_2024.pdf',
        },
        {
          id: '5',
          volunteerId: '5',
          volunteerName: 'Tommy Anderson',
          volunteerEmail: 'tommy.a@example.com',
          type: 'minor',
          status: 'active',
          signedDate: '2024-09-01',
          expirationDate: '2025-09-01',
          parentGuardian: 'Robert Anderson',
          documentUrl: 'waiver_tommy_anderson_2024.pdf',
        },
      ];
      setWaivers(mockWaivers);
    } catch (error) {
      console.error('Error fetching waivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterWaivers = () => {
    let filtered = [...waivers];

    // Tab filter
    if (activeTab === 'expiring') {
      const thirtyDaysFromNow = addDays(new Date(), 30);
      filtered = filtered.filter(w => 
        w.expirationDate && 
        isBefore(new Date(w.expirationDate), thirtyDaysFromNow) &&
        isAfter(new Date(w.expirationDate), new Date())
      );
    } else if (activeTab === 'expired') {
      filtered = filtered.filter(w => w.status === 'expired');
    } else if (activeTab === 'pending') {
      filtered = filtered.filter(w => w.status === 'pending');
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(w =>
        w.volunteerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.volunteerEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(w => w.status === statusFilter);
    }

    setFilteredWaivers(filtered);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; icon: any; label: string }> = {
      active: { 
        className: 'bg-green-100 text-green-800', 
        icon: CheckCircle,
        label: 'Active' 
      },
      expired: { 
        className: 'bg-red-100 text-red-800', 
        icon: XCircle,
        label: 'Expired' 
      },
      pending: { 
        className: 'bg-yellow-100 text-yellow-800', 
        icon: Clock,
        label: 'Pending' 
      },
      rejected: { 
        className: 'bg-gray-100 text-gray-800', 
        icon: XCircle,
        label: 'Rejected' 
      },
    };
    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;
    return (
      <Badge className={`${variant.className} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {variant.label}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      adult: { className: 'bg-blue-100 text-blue-800', label: 'Adult' },
      minor: { className: 'bg-purple-100 text-purple-800', label: 'Minor' },
      household: { className: 'bg-indigo-100 text-indigo-800', label: 'Household' },
    };
    const variant = variants[type] || variants.adult;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const sendWaiverReminder = (waiverId: string) => {
    console.log('Sending reminder for waiver:', waiverId);
    // Implement sending reminder logic
  };

  const exportWaiverReport = () => {
    console.log('Exporting waiver report');
    // Implement export logic
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Waiver Management
          </CardTitle>
          <CardDescription>
            Manage volunteer liability waivers and track expiration dates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Waivers</p>
                    <p className="text-2xl font-bold">
                      {waivers.filter(w => w.status === 'active').length}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {waivers.filter(w => {
                        if (!w.expirationDate) return false;
                        const thirtyDaysFromNow = addDays(new Date(), 30);
                        return isBefore(new Date(w.expirationDate), thirtyDaysFromNow) &&
                               isAfter(new Date(w.expirationDate), new Date());
                      }).length}
                    </p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Expired</p>
                    <p className="text-2xl font-bold text-red-600">
                      {waivers.filter(w => w.status === 'expired').length}
                    </p>
                  </div>
                  <XCircle className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {waivers.filter(w => w.status === 'pending').length}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="all">All Waivers</TabsTrigger>
                <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>
                <TabsTrigger value="expired">Expired</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
              </TabsList>
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportWaiverReport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
                <Button>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Waiver
                </Button>
              </div>
            </div>

            <div className="flex gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <TabsContent value={activeTab}>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Volunteer</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Signed Date</TableHead>
                      <TableHead>Expiration</TableHead>
                      <TableHead>Coverage</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          Loading waivers...
                        </TableCell>
                      </TableRow>
                    ) : filteredWaivers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          No waivers found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredWaivers.map((waiver) => (
                        <TableRow key={waiver.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{waiver.volunteerName}</p>
                              <p className="text-sm text-gray-500">{waiver.volunteerEmail}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getTypeBadge(waiver.type)}</TableCell>
                          <TableCell>{getStatusBadge(waiver.status)}</TableCell>
                          <TableCell>
                            {waiver.signedDate
                              ? format(new Date(waiver.signedDate), 'MMM dd, yyyy')
                              : '-'}
                          </TableCell>
                          <TableCell>
                            {waiver.expirationDate ? (
                              <div className="flex items-center gap-1">
                                {isBefore(new Date(waiver.expirationDate), addDays(new Date(), 30)) && (
                                  <AlertCircle className="h-4 w-4 text-orange-500" />
                                )}
                                {format(new Date(waiver.expirationDate), 'MMM dd, yyyy')}
                              </div>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell>
                            {waiver.type === 'household' && waiver.householdMembers ? (
                              <div className="text-sm">
                                <p className="font-medium">{waiver.householdMembers.length} members</p>
                                <p className="text-gray-500">{waiver.householdMembers.slice(0, 2).join(', ')}
                                  {waiver.householdMembers.length > 2 && '...'}
                                </p>
                              </div>
                            ) : waiver.type === 'minor' && waiver.parentGuardian ? (
                              <div className="text-sm">
                                <p className="text-gray-500">Guardian: {waiver.parentGuardian}</p>
                              </div>
                            ) : (
                              <span className="text-gray-500">Individual</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {waiver.documentUrl && (
                                <Button variant="ghost" size="sm">
                                  <FileText className="h-4 w-4" />
                                </Button>
                              )}
                              {(waiver.status === 'pending' || waiver.status === 'expired') && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => sendWaiverReminder(waiver.id)}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};