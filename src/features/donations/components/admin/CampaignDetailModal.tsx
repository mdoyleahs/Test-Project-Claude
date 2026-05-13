import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { 
  DollarSign, Calendar, Users, TrendingUp, Clock, Edit, 
  Mail, Target, Gift, BarChart3, Share2, Download
} from 'lucide-react';
import { Campaign, getDonations, getDonors, Donation, Donor } from '@/data/mockDonorData';
import { format, differenceInDays } from 'date-fns';

interface CampaignDetailModalProps {
  campaign: Campaign;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

const CampaignDetailModal: React.FC<CampaignDetailModalProps> = ({
  campaign,
  isOpen,
  onClose,
  onEdit
}) => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen && campaign) {
      loadCampaignData();
    }
  }, [isOpen, campaign]);

  const loadCampaignData = () => {
    const allDonations = getDonations();
    const campaignDonations = allDonations.filter(d => d.campaign === campaign.name);
    setDonations(campaignDonations);

    const allDonors = getDonors();
    const donorIds = new Set(campaignDonations.map(d => d.donorId));
    const campaignDonors = allDonors.filter(d => donorIds.has(d.id));
    setDonors(campaignDonors);
  };

  const stats = {
    raised: donations.reduce((sum, d) => sum + d.amount, 0),
    percentage: 0,
    donorCount: donors.length,
    donationCount: donations.length,
    averageDonation: 0,
    largestDonation: Math.max(...donations.map(d => d.amount), 0),
    daysRemaining: differenceInDays(new Date(campaign.endDate), new Date()),
    duration: differenceInDays(new Date(campaign.endDate), new Date(campaign.startDate))
  };

  stats.percentage = Math.min((stats.raised / campaign.goal) * 100, 100);
  stats.averageDonation = stats.donationCount > 0 ? stats.raised / stats.donationCount : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const topDonors = donations
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map(donation => {
      const donor = donors.find(d => d.id === donation.donorId);
      return { donation, donor };
    });

  const recentDonations = donations
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl">{campaign.name}</DialogTitle>
              <p className="text-muted-foreground mt-1">{campaign.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getStatusColor(campaign.status)}>
                {campaign.status}
              </Badge>
              <Button onClick={onEdit} size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="donors">Top Donors</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[450px] mt-4">
            <TabsContent value="overview" className="space-y-4">
              {/* Progress Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Campaign Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Progress to Goal</span>
                      <span className="font-medium">{stats.percentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={stats.percentage} className="h-3" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Raised</p>
                      <p className="text-2xl font-bold">${stats.raised.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Goal</p>
                      <p className="text-2xl font-bold">${campaign.goal.toLocaleString()}</p>
                    </div>
                  </div>

                  {stats.raised < campaign.goal && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm">
                        ${(campaign.goal - stats.raised).toLocaleString()} remaining to reach goal
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Donors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-2xl font-bold">{stats.donorCount}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Gifts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Gift className="h-4 w-4 text-muted-foreground" />
                      <span className="text-2xl font-bold">{stats.donationCount}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Average Gift</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span className="text-2xl font-bold">
                        ${Math.round(stats.averageDonation).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Days Left</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-2xl font-bold">
                        {stats.daysRemaining > 0 ? stats.daysRemaining : 0}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Campaign Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Campaign Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p className="font-medium capitalize">{campaign.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">{stats.duration} days</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Start Date</p>
                      <p className="font-medium">
                        {format(new Date(campaign.startDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">End Date</p>
                      <p className="font-medium">
                        {format(new Date(campaign.endDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  
                  {stats.largestDonation > 0 && (
                    <div className="pt-3 border-t">
                      <p className="text-sm text-muted-foreground">Largest Gift</p>
                      <p className="font-medium">${stats.largestDonation.toLocaleString()}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="donations" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Donations</CardTitle>
                  <CardDescription>
                    Latest contributions to this campaign
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Donor</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentDonations.map(donation => {
                        const donor = donors.find(d => d.id === donation.donorId);
                        return (
                          <TableRow key={donation.id}>
                            <TableCell>
                              {donor ? (
                                <div>
                                  <p className="font-medium">
                                    {donor.firstName} {donor.lastName}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {donor.email}
                                  </p>
                                </div>
                              ) : (
                                'Anonymous'
                              )}
                            </TableCell>
                            <TableCell className="font-medium">
                              ${donation.amount.toLocaleString()}
                            </TableCell>
                            <TableCell>
                              {format(new Date(donation.date), 'MMM dd, yyyy')}
                            </TableCell>
                            <TableCell className="capitalize">
                              {donation.paymentMethod.replace('-', ' ')}
                            </TableCell>
                            <TableCell>
                              <Badge variant={donation.status === 'completed' ? 'success' : 'secondary'}>
                                {donation.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  {donations.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No donations yet for this campaign
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="donors" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top Donors</CardTitle>
                  <CardDescription>
                    Largest contributors to this campaign
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topDonors.map(({ donation, donor }, index) => (
                      <div key={donation.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">
                              {donor ? `${donor.firstName} ${donor.lastName}` : 'Anonymous'}
                            </p>
                            {donor && (
                              <p className="text-sm text-muted-foreground">{donor.email}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            ${donation.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(donation.date), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                    ))}
                    {donations.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No donors yet for this campaign
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Donor Segments */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Donor Breakdown</CardTitle>
                  <CardDescription>
                    Distribution by donor type
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {['major', 'mid-level', 'regular'].map(segment => {
                      const segmentDonors = donors.filter(d => d.donorSegment === segment);
                      const segmentTotal = donations
                        .filter(d => segmentDonors.some(donor => donor.id === d.donorId))
                        .reduce((sum, d) => sum + d.amount, 0);
                      
                      return (
                        <div key={segment} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium capitalize">{segment.replace('-', ' ')} Donors</p>
                            <p className="text-sm text-muted-foreground">
                              {segmentDonors.length} donors
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">${segmentTotal.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">
                              {stats.raised > 0 ? ((segmentTotal / stats.raised) * 100).toFixed(1) : 0}% of total
                            </p>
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
                  <CardTitle className="text-lg">Campaign Analytics</CardTitle>
                  <CardDescription>
                    Performance metrics and insights
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-20">
                    <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Analytics Coming Soon</h3>
                    <p className="text-muted-foreground">
                      Detailed performance analytics and donation trends will be available here
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Email Donors
            </Button>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CampaignDetailModal;