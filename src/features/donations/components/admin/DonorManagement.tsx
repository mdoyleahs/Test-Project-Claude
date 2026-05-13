import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { 
  Search, Filter, Plus, Edit, Trash2, Mail, Phone, MapPin, 
  DollarSign, Calendar, Tag, User, Building, Heart, TrendingUp,
  Download, Upload, ChevronLeft, ChevronRight, Eye
} from 'lucide-react';
import { getDonors, Donor } from '@/data/mockDonorData';
import { toast } from '@/shared/hooks/use-toast';
import { format } from 'date-fns';
import DonorProfileModal from './DonorProfileModal';
import DonorFormModal from './DonorFormModal';

const ITEMS_PER_PAGE = 10;

const DonorManagement = () => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);

  useEffect(() => {
    loadDonors();
  }, []);

  useEffect(() => {
    filterDonors();
  }, [donors, searchTerm, filterType]);

  const loadDonors = () => {
    setLoading(true);
    const data = getDonors();
    setDonors(data);
    setLoading(false);
  };

  const filterDonors = () => {
    let filtered = [...donors];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(donor =>
        donor.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donor.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donor.phone.includes(searchTerm)
      );
    }


    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(donor => donor.donorType === filterType);
    }

    setFilteredDonors(filtered);
    setCurrentPage(1);
  };

  const handleViewProfile = (donor: Donor) => {
    setSelectedDonor(donor);
    setIsProfileModalOpen(true);
  };

  const handleEditDonor = (donor: Donor) => {
    setEditingDonor(donor);
    setIsFormModalOpen(true);
  };

  const handleCreateDonor = () => {
    setEditingDonor(null);
    setIsFormModalOpen(true);
  };

  const handleExportDonors = () => {
    // Convert donors to CSV
    const headers = ['First Name', 'Last Name', 'Email', 'Phone', 'Type', 'Segment', 'Total Donated', 'Last Donation'];
    const csvData = filteredDonors.map(donor => [
      donor.firstName,
      donor.lastName,
      donor.email,
      donor.phone,
      donor.donorType,
      donor.donorSegment,
      donor.totalDonated,
      donor.lastDonationDate || ''
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donors-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    
    toast({
      title: 'Export Complete',
      description: `Exported ${filteredDonors.length} donors to CSV`,
    });
  };

  const getSegmentBadgeVariant = (segment: string) => {
    switch (segment) {
      case 'major': return 'default';
      case 'mid-level': return 'secondary';
      case 'regular': return 'outline';
      case 'first-time': return 'success';
      case 'lapsed': return 'destructive';
      default: return 'outline';
    }
  };

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'individual': return 'outline';
      case 'corporate': return 'secondary';
      case 'foundation': return 'default';
      case 'church': return 'outline';
      default: return 'outline';
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredDonors.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentDonors = filteredDonors.slice(startIndex, endIndex);

  // Calculate statistics
  const totalDonorsCount = filteredDonors.length;
  const totalDonationsAmount = filteredDonors.reduce((sum, donor) => sum + donor.totalDonated, 0);
  const averageDonation = totalDonorsCount > 0 ? totalDonationsAmount / totalDonorsCount : 0;
  const recurringDonorsCount = filteredDonors.filter(d => d.isRecurringDonor).length;

  if (loading) {
    return <div className="text-center py-8">Loading donors...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Donor Management</h2>
        <p className="text-muted-foreground">
          Manage donor profiles, contact information, and communication preferences
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donors</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDonorsCount}</div>
            <p className="text-xs text-muted-foreground">Active in database</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donated</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalDonationsAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lifetime giving</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average per Donor</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${averageDonation.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lifetime average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recurring Donors</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recurringDonorsCount}</div>
            <p className="text-xs text-muted-foreground">Monthly/annual givers</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
          <CardDescription>Find and filter donor records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Name, email, phone, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>


            <div>
              <Label htmlFor="filter-type">Type</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger id="filter-type" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                  <SelectItem value="foundation">Foundation</SelectItem>
                  <SelectItem value="church">Church</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end space-x-2">
              <Button onClick={handleCreateDonor} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Add Donor
              </Button>
              <Button onClick={handleExportDonors} variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Donors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Donors</CardTitle>
          <CardDescription>
            Showing {startIndex + 1} to {Math.min(endIndex, filteredDonors.length)} of {filteredDonors.length} donors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Total Given</TableHead>
                  <TableHead>Last Gift</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentDonors.map(donor => (
                  <TableRow key={donor.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{donor.firstName} {donor.lastName}</span>
                        {donor.occupation && (
                          <span className="text-sm text-muted-foreground">{donor.occupation}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{donor.email}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{donor.phone}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeBadgeVariant(donor.donorType)}>
                        {donor.donorType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">${donor.totalDonated.toLocaleString()}</span>
                        <span className="text-sm text-muted-foreground">
                          {donor.donationCount} gifts
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {donor.lastDonationDate ? (
                        <div className="flex flex-col">
                          <span className="text-sm">
                            {format(new Date(donor.lastDonationDate), 'MMM dd, yyyy')}
                          </span>
                          {donor.isRecurringDonor && (
                            <Badge variant="success" className="w-fit mt-1">
                              Recurring
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">No donations</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewProfile(donor)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditDonor(donor)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {currentDonors.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No donors found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {selectedDonor && (
        <DonorProfileModal
          donor={selectedDonor}
          isOpen={isProfileModalOpen}
          onClose={() => {
            setIsProfileModalOpen(false);
            setSelectedDonor(null);
          }}
          onEdit={() => {
            setIsProfileModalOpen(false);
            handleEditDonor(selectedDonor);
          }}
        />
      )}

      <DonorFormModal
        donor={editingDonor}
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingDonor(null);
        }}
        onSave={() => {
          loadDonors();
          setIsFormModalOpen(false);
          setEditingDonor(null);
        }}
      />
    </div>
  );
};

export default DonorManagement;