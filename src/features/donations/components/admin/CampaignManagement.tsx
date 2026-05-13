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
  TrendingUp, Target, Users, Clock, Eye, Archive, Play, Pause,
  ChevronLeft, ChevronRight, Mail, BarChart3, Download
} from 'lucide-react';
import { getCampaigns, getDonations, Campaign, Donation } from '@/data/mockDonorData';
import { toast } from '@/shared/hooks/use-toast';
import { format, differenceInDays, isAfter, isBefore, isWithinInterval } from 'date-fns';
import CampaignFormModal from './CampaignFormModal';
import CampaignDetailModal from './CampaignDetailModal';

const ITEMS_PER_PAGE = 10;

const CampaignManagement = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterCampaigns();
  }, [campaigns, searchTerm, filterStatus, filterType]);

  const loadData = async () => {
    setLoading(true);
    try {
      const campaignsData = getCampaigns();
      const donationsData = getDonations();
      setCampaigns(campaignsData);
      setDonations(donationsData);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load campaigns',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterCampaigns = () => {
    let filtered = [...campaigns];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(campaign =>
        campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(campaign => campaign.status === filterStatus);
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(campaign => campaign.type === filterType);
    }

    setFilteredCampaigns(filtered);
    setCurrentPage(1);
  };

  const getCampaignDonations = (campaignName: string) => {
    return donations.filter(d => d.campaign === campaignName);
  };

  const getCampaignProgress = (campaign: Campaign) => {
    const campaignDonations = getCampaignDonations(campaign.name);
    const raised = campaignDonations.reduce((sum, d) => sum + d.amount, 0);
    return {
      raised,
      percentage: Math.min((raised / campaign.goal) * 100, 100),
      donorCount: new Set(campaignDonations.map(d => d.donorId)).size,
      donationCount: campaignDonations.length
    };
  };

  const getCampaignDaysRemaining = (campaign: Campaign) => {
    const endDate = new Date(campaign.endDate);
    const today = new Date();
    const days = differenceInDays(endDate, today);
    return days > 0 ? days : 0;
  };

  const handleCreateCampaign = () => {
    setSelectedCampaign(null);
    setShowCampaignModal(true);
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowCampaignModal(true);
  };

  const handleViewDetails = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowDetailModal(true);
  };

  const handleSaveCampaign = (campaignData: Partial<Campaign>) => {
    if (selectedCampaign) {
      // Update existing campaign
      setCampaigns(prev => prev.map(c => 
        c.id === selectedCampaign.id 
          ? { ...c, ...campaignData, updatedAt: new Date().toISOString() }
          : c
      ));
      toast({
        title: 'Success',
        description: 'Campaign updated successfully'
      });
    } else {
      // Create new campaign
      const newCampaign: Campaign = {
        id: `campaign-${Date.now()}`,
        ...campaignData as Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setCampaigns(prev => [...prev, newCampaign]);
      toast({
        title: 'Success',
        description: 'Campaign created successfully'
      });
    }
    setShowCampaignModal(false);
  };

  const handleDeleteCampaign = (campaignId: string) => {
    setCampaigns(prev => prev.filter(c => c.id !== campaignId));
    toast({
      title: 'Success',
      description: 'Campaign deleted successfully'
    });
  };

  const handleToggleStatus = (campaign: Campaign) => {
    const newStatus = campaign.status === 'active' ? 'paused' : 'active';
    setCampaigns(prev => prev.map(c => 
      c.id === campaign.id 
        ? { ...c, status: newStatus, updatedAt: new Date().toISOString() }
        : c
    ));
    toast({
      title: 'Success',
      description: `Campaign ${newStatus === 'active' ? 'activated' : 'paused'} successfully`
    });
  };

  const exportCampaigns = () => {
    const csv = [
      ['Name', 'Type', 'Status', 'Goal', 'Raised', 'Progress', 'Donors', 'Start Date', 'End Date'],
      ...filteredCampaigns.map(campaign => {
        const progress = getCampaignProgress(campaign);
        return [
          campaign.name,
          campaign.type,
          campaign.status,
          campaign.goal,
          progress.raised,
          `${progress.percentage.toFixed(1)}%`,
          progress.donorCount,
          format(new Date(campaign.startDate), 'yyyy-MM-dd'),
          format(new Date(campaign.endDate), 'yyyy-MM-dd')
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campaigns-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  // Calculate statistics
  const stats = {
    totalCampaigns: campaigns.length,
    activeCampaigns: campaigns.filter(c => c.status === 'active').length,
    totalGoal: campaigns.reduce((sum, c) => sum + c.goal, 0),
    totalRaised: campaigns.reduce((sum, c) => {
      const progress = getCampaignProgress(c);
      return sum + progress.raised;
    }, 0)
  };

  const paginatedCampaigns = filteredCampaigns.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredCampaigns.length / ITEMS_PER_PAGE);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'annual': return <Calendar className="h-4 w-4" />;
      case 'capital': return <Target className="h-4 w-4" />;
      case 'emergency': return <Clock className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading campaigns...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Campaign Management</h2>
          <p className="text-muted-foreground">Create and manage fundraising campaigns</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCampaigns}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleCreateCampaign}>
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCampaigns}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeCampaigns} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goal</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalGoal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Combined campaign goals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Raised</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRaised.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.totalRaised / stats.totalGoal) * 100).toFixed(1)}% of goal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.filter(c => c.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Completed campaigns
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="active">Active Campaigns</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>All Campaigns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search campaigns..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="annual">Annual Fund</SelectItem>
                    <SelectItem value="capital">Capital Campaign</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="special">Special Project</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Campaigns Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Campaign</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Goal</TableHead>
                      <TableHead>Raised</TableHead>
                      <TableHead>Days Left</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedCampaigns.map(campaign => {
                      const progress = getCampaignProgress(campaign);
                      const daysLeft = getCampaignDaysRemaining(campaign);
                      
                      return (
                        <TableRow key={campaign.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{campaign.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {progress.donorCount} donors
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getTypeIcon(campaign.type)}
                              <span className="capitalize">{campaign.type}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(campaign.status)}>
                              {campaign.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="w-full">
                              <Progress value={progress.percentage} className="h-2" />
                              <p className="text-xs text-muted-foreground mt-1">
                                {progress.percentage.toFixed(1)}%
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>${campaign.goal.toLocaleString()}</TableCell>
                          <TableCell>${progress.raised.toLocaleString()}</TableCell>
                          <TableCell>
                            {campaign.status === 'active' ? (
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {daysLeft} days
                              </div>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleViewDetails(campaign)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditCampaign(campaign)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleToggleStatus(campaign)}
                              >
                                {campaign.status === 'active' ? (
                                  <Pause className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteCampaign(campaign.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
                    {Math.min(currentPage * ITEMS_PER_PAGE, filteredCampaigns.length)} of{' '}
                    {filteredCampaigns.length} campaigns
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaigns.filter(c => c.status === 'active').map(campaign => {
              const progress = getCampaignProgress(campaign);
              const daysLeft = getCampaignDaysRemaining(campaign);
              
              return (
                <Card key={campaign.id} className="cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => handleViewDetails(campaign)}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{campaign.name}</CardTitle>
                        <CardDescription>{campaign.description}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(campaign.status)}>
                        {campaign.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progress</span>
                        <span className="font-medium">{progress.percentage.toFixed(1)}%</span>
                      </div>
                      <Progress value={progress.percentage} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Raised</p>
                        <p className="font-semibold">${progress.raised.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Goal</p>
                        <p className="font-semibold">${campaign.goal.toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{progress.donorCount} donors</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{daysLeft} days left</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Completed Campaigns</CardTitle>
              <CardDescription>
                Campaigns that have reached their end date or goal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.filter(c => c.status === 'completed').map(campaign => {
                  const progress = getCampaignProgress(campaign);
                  
                  return (
                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{campaign.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Ended {format(new Date(campaign.endDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                      <div className="flex items-center gap-8">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Raised</p>
                          <p className="font-semibold">${progress.raised.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Goal</p>
                          <p className="font-semibold">${campaign.goal.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Success</p>
                          <p className="font-semibold">{progress.percentage.toFixed(1)}%</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(campaign)}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Analytics</CardTitle>
              <CardDescription>
                Performance metrics and insights across all campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-20">
                <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Analytics Coming Soon</h3>
                <p className="text-muted-foreground">
                  Detailed campaign performance analytics will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      {showCampaignModal && (
        <CampaignFormModal
          campaign={selectedCampaign}
          isOpen={showCampaignModal}
          onClose={() => setShowCampaignModal(false)}
          onSave={handleSaveCampaign}
        />
      )}

      {showDetailModal && selectedCampaign && (
        <CampaignDetailModal
          campaign={selectedCampaign}
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          onEdit={() => {
            setShowDetailModal(false);
            handleEditCampaign(selectedCampaign);
          }}
        />
      )}
    </div>
  );
};

export default CampaignManagement;