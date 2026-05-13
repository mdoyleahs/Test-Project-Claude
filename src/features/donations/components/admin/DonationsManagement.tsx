import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Progress } from '@/shared/components/ui/progress';
import { 
  Search, Filter, Plus, Edit, Trash2, DollarSign, Calendar, 
  TrendingUp, Download, FileText, Target, Gift, Receipt,
  ChevronLeft, ChevronRight, Eye, CreditCard, CheckCircle
} from 'lucide-react';
import { getDonations, getCampaigns, getPledges, getDonors, Donation, Campaign, Pledge } from '@/data/mockDonorData';
import { toast } from '@/shared/hooks/use-toast';
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from 'date-fns';
import DonationFormModal from './DonationFormModal';

const ITEMS_PER_PAGE = 10;

const DonationsManagement = () => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDesignation, setFilterDesignation] = useState<string>('all');
  const [filterCampaign, setFilterCampaign] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [activeTab, setActiveTab] = useState('donations');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterDonations();
  }, [donations, searchTerm, filterDesignation, filterCampaign, filterDateRange]);

  const loadData = () => {
    setLoading(true);
    const donationsData = getDonations();
    const campaignsData = getCampaigns();
    const pledgesData = getPledges();
    setDonations(donationsData);
    setCampaigns(campaignsData);
    setPledges(pledgesData);
    setLoading(false);
  };

  const filterDonations = () => {
    let filtered = [...donations];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(donation =>
        donation.donorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.transactionId?.includes(searchTerm) ||
        donation.checkNumber?.includes(searchTerm)
      );
    }

    // Designation filter
    if (filterDesignation !== 'all') {
      filtered = filtered.filter(donation => donation.designation === filterDesignation);
    }

    // Campaign filter
    if (filterCampaign !== 'all') {
      filtered = filtered.filter(donation => donation.campaign === filterCampaign);
    }

    // Date range filter
    const now = new Date();
    if (filterDateRange !== 'all') {
      filtered = filtered.filter(donation => {
        const donationDate = new Date(donation.date);
        switch (filterDateRange) {
          case 'today':
            return format(donationDate, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
          case 'this-month':
            return isWithinInterval(donationDate, {
              start: startOfMonth(now),
              end: endOfMonth(now)
            });
          case 'this-year':
            return isWithinInterval(donationDate, {
              start: startOfYear(now),
              end: endOfYear(now)
            });
          default:
            return true;
        }
      });
    }

    setFilteredDonations(filtered);
    setCurrentPage(1);
  };

  const handleCreateDonation = () => {
    setEditingDonation(null);
    setIsDonationModalOpen(true);
  };

  const handleEditDonation = (donation: Donation) => {
    setEditingDonation(donation);
    setIsDonationModalOpen(true);
  };

  const handleExportDonations = () => {
    const headers = ['Date', 'Donor', 'Amount', 'Designation', 'Campaign', 'Payment Method', 'Receipt Sent'];
    const csvData = filteredDonations.map(donation => [
      donation.date,
      donation.donorName,
      donation.amount,
      donation.designation,
      donation.campaign || '',
      donation.paymentMethod,
      donation.receiptSent ? 'Yes' : 'No'
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donations-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    
    toast({
      title: 'Export Complete',
      description: `Exported ${filteredDonations.length} donations to CSV`,
    });
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'credit_card':
      case 'debit_card':
        return <CreditCard className="h-4 w-4" />;
      case 'check':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <DollarSign className="h-4 w-4" />;
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredDonations.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentDonations = filteredDonations.slice(startIndex, endIndex);

  // Calculate statistics
  const totalDonations = filteredDonations.reduce((sum, d) => sum + d.amount, 0);
  const averageDonation = filteredDonations.length > 0 ? totalDonations / filteredDonations.length : 0;
  const recurringCount = filteredDonations.filter(d => d.isRecurring).length;
  const thisMonthDonations = filteredDonations.filter(d => {
    const donationDate = new Date(d.date);
    return isWithinInterval(donationDate, {
      start: startOfMonth(new Date()),
      end: endOfMonth(new Date())
    });
  });
  const thisMonthTotal = thisMonthDonations.reduce((sum, d) => sum + d.amount, 0);

  if (loading) {
    return <div className="text-center py-8">Loading donations...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Donations Management</h2>
        <p className="text-muted-foreground">
          Track donations, pledges, campaigns, and generate reports
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalDonations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {filteredDonations.length} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${thisMonthTotal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {thisMonthDonations.length} donations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Gift</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${Math.round(averageDonation).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Per transaction</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recurring</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recurringCount}</div>
            <p className="text-xs text-muted-foreground">Active subscriptions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="donations">Donations</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="pledges">Pledges</TabsTrigger>
        </TabsList>

        <TabsContent value="donations" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Search & Filter</CardTitle>
              <CardDescription>Find and filter donation records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                <div className="lg:col-span-2">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Donor name or transaction ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="filter-designation">Designation</Label>
                  <Select value={filterDesignation} onValueChange={setFilterDesignation}>
                    <SelectTrigger id="filter-designation" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="pantry">Pantry</SelectItem>
                      <SelectItem value="youth">Youth</SelectItem>
                      <SelectItem value="missions">Missions</SelectItem>
                      <SelectItem value="building">Building</SelectItem>
                      <SelectItem value="special_project">Special Project</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="filter-campaign">Campaign</Label>
                  <Select value={filterCampaign} onValueChange={setFilterCampaign}>
                    <SelectTrigger id="filter-campaign" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Campaigns</SelectItem>
                      {campaigns.map(campaign => (
                        <SelectItem key={campaign.id} value={campaign.name}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="filter-date">Date Range</Label>
                  <Select value={filterDateRange} onValueChange={setFilterDateRange}>
                    <SelectTrigger id="filter-date" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="this-month">This Month</SelectItem>
                      <SelectItem value="this-year">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end space-x-2">
                  <Button onClick={handleCreateDonation} className="flex-1">
                    <Plus className="h-4 w-4 mr-2" />
                    Record
                  </Button>
                  <Button onClick={handleExportDonations} variant="outline" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Donations Table */}
          <Card>
            <CardHeader>
              <CardTitle>Donation Records</CardTitle>
              <CardDescription>
                Showing {startIndex + 1} to {Math.min(endIndex, filteredDonations.length)} of {filteredDonations.length} donations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Donor</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Campaign</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentDonations.map(donation => (
                      <TableRow key={donation.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {format(new Date(donation.date), 'MMM dd, yyyy')}
                            </span>
                            {donation.isRecurring && (
                              <Badge variant="success" className="w-fit mt-1">
                                Recurring
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{donation.donorName}</TableCell>
                        <TableCell>
                          <span className="font-medium">${donation.amount.toLocaleString()}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {donation.designation}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {donation.campaign ? (
                            <span className="text-sm">{donation.campaign}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getPaymentMethodIcon(donation.paymentMethod)}
                            <span className="text-sm">{donation.paymentMethod.replace('_', ' ')}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {donation.receiptSent && (
                              <Badge variant="outline" className="w-fit">
                                <Receipt className="h-3 w-3 mr-1" />
                                Receipt
                              </Badge>
                            )}
                            {donation.acknowledgmentSent && (
                              <Badge variant="outline" className="w-fit">
                                <FileText className="h-3 w-3 mr-1" />
                                Thanked
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditDonation(donation)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {currentDonations.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          No donations found matching your filters.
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
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Campaigns</CardTitle>
              <CardDescription>Track fundraising campaigns and progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.map(campaign => (
                  <div key={campaign.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{campaign.name}</h4>
                        <p className="text-sm text-muted-foreground">{campaign.description}</p>
                      </div>
                      <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                        {campaign.status}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>${campaign.raised.toLocaleString()} raised</span>
                        <span>${campaign.goal.toLocaleString()} goal</span>
                      </div>
                      <Progress value={(campaign.raised / campaign.goal) * 100} className="h-2" />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{campaign.donorCount} donors • {campaign.donationCount} donations</span>
                      <span>{format(new Date(campaign.startDate), 'MMM dd')} - {format(new Date(campaign.endDate), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pledges" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Pledges</CardTitle>
              <CardDescription>Track pledge commitments and fulfillment</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Donor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pledges.map(pledge => (
                    <TableRow key={pledge.id}>
                      <TableCell>{pledge.donorName}</TableCell>
                      <TableCell className="font-medium">${pledge.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{pledge.frequency}</Badge>
                      </TableCell>
                      <TableCell>{pledge.campaign}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Progress value={(pledge.amountFulfilled / pledge.amount) * 100} className="h-2 w-20" />
                          <span className="text-xs text-muted-foreground">
                            ${pledge.amountFulfilled.toLocaleString()} / ${pledge.amount.toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={pledge.status === 'active' ? 'default' : pledge.status === 'completed' ? 'success' : 'secondary'}>
                          {pledge.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Donation Form Modal */}
      <DonationFormModal
        donation={editingDonation}
        isOpen={isDonationModalOpen}
        onClose={() => {
          setIsDonationModalOpen(false);
          setEditingDonation(null);
        }}
        onSave={() => {
          loadData();
          setIsDonationModalOpen(false);
          setEditingDonation(null);
        }}
      />
    </div>
  );
};

export default DonationsManagement;