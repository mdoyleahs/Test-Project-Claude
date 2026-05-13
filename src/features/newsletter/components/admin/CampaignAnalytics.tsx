import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Badge } from '@/shared/components/ui/badge';
import {
  BarChart3,
  TrendingUp,
  Users,
  Mail,
  MousePointer,
  Eye,
  Clock,
  Target,
  Activity,
  PieChart,
  Calendar,
  Download,
} from 'lucide-react';
import { CampaignStats, SubscriberActivity } from '../../types';
import { useCampaignAnalytics, useSubscriberActivity, useExportAnalyticsReport } from '../../hooks/useNewsletter';
import { format, subDays } from 'date-fns';
import { Button } from '@/shared/components/ui/button';
import { Progress } from '@/shared/components/ui/progress';

const CampaignAnalytics: React.FC = () => {
  const [selectedCampaign, setSelectedCampaign] = useState<string>('all');
  const [dateRange, setDateRange] = useState('7days');
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [subscriberActivity, setSubscriberActivity] = useState<SubscriberActivity[]>([]);

  useEffect(() => {
    loadCampaigns();
    loadAnalytics();
  }, [selectedCampaign, dateRange]);

  const loadCampaigns = async () => {
    try {
      const data = await newsletterService.getNewsletters();
      setCampaigns(data.filter(n => n.status === 'sent'));
    } catch (error) {
      console.error('Error loading campaigns:', error);
    }
  };

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await newsletterService.getCampaignAnalytics(selectedCampaign, dateRange);
      setStats(data);
      
      const activity = await newsletterService.getSubscriberActivity(selectedCampaign);
      setSubscriberActivity(activity);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async () => {
    try {
      const data = await newsletterService.exportAnalyticsReport(selectedCampaign, dateRange);
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `campaign-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const mockStats = {
    totalSent: 5432,
    delivered: 5301,
    bounced: 131,
    opened: 2854,
    clicked: 743,
    unsubscribed: 23,
    complaints: 2,
    openRate: 53.8,
    clickRate: 14.0,
    bounceRate: 2.4,
    deliveryRate: 97.6,
    uniqueOpens: 2102,
    uniqueClicks: 521,
    totalClicks: 1843,
    averageOpenTime: '2h 34m',
    topLinks: [
      { url: 'https://kcdreamcenter.org/donate', clicks: 342, percentage: 46 },
      { url: 'https://kcdreamcenter.org/events', clicks: 201, percentage: 27 },
      { url: 'https://kcdreamcenter.org/volunteer', clicks: 156, percentage: 21 },
      { url: 'https://kcdreamcenter.org/about', clicks: 44, percentage: 6 },
    ],
    deviceStats: {
      desktop: 45,
      mobile: 48,
      tablet: 7,
    },
    clientStats: {
      gmail: 42,
      outlook: 28,
      apple: 18,
      other: 12,
    },
    hourlyActivity: Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      opens: Math.floor(Math.random() * 200),
      clicks: Math.floor(Math.random() * 50),
    })),
    growth: {
      subscribers: 12.5,
      engagement: 8.3,
      clickThrough: -2.1,
    },
  };

  const displayStats = stats || mockStats;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold">Campaign Analytics</h3>
          <p className="text-muted-foreground">Track and analyze your email campaign performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select campaign" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Campaigns</SelectItem>
              {campaigns.map(campaign => (
                <SelectItem key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="year">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.openRate}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {displayStats.growth.engagement > 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  <span className="text-green-500">+{displayStats.growth.engagement}%</span>
                </>
              ) : (
                <>
                  <TrendingUp className="h-3 w-3 text-red-500 mr-1 rotate-180" />
                  <span className="text-red-500">{displayStats.growth.engagement}%</span>
                </>
              )}
              <span className="ml-1">vs last period</span>
            </div>
            <Progress value={displayStats.openRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Click Rate</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.clickRate}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {displayStats.growth.clickThrough > 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                  <span className="text-green-500">+{displayStats.growth.clickThrough}%</span>
                </>
              ) : (
                <>
                  <TrendingUp className="h-3 w-3 text-red-500 mr-1 rotate-180" />
                  <span className="text-red-500">{displayStats.growth.clickThrough}%</span>
                </>
              )}
              <span className="ml-1">vs last period</span>
            </div>
            <Progress value={displayStats.clickRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.delivered.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {displayStats.deliveryRate}% delivery rate
            </p>
            <Progress value={displayStats.deliveryRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.uniqueOpens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Unique opens
            </p>
            <div className="mt-2 text-xs">
              <span className="font-medium">{displayStats.uniqueClicks}</span> unique clicks
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="links">Link Tracking</TabsTrigger>
          <TabsTrigger value="devices">Devices & Clients</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Performance Overview</CardTitle>
              <CardDescription>Key metrics for your email campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Sent</p>
                    <p className="text-2xl font-bold">{displayStats.totalSent.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Opens</p>
                    <p className="text-2xl font-bold">{displayStats.opened.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Clicks</p>
                    <p className="text-2xl font-bold">{displayStats.totalClicks.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg Open Time</p>
                    <p className="text-2xl font-bold">{displayStats.averageOpenTime}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Hourly Activity</h4>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <BarChart3 className="h-8 w-8 text-muted-foreground" />
                    <span className="ml-2 text-muted-foreground">Activity chart visualization</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Subscriber Engagement</CardTitle>
              <CardDescription>How subscribers interact with your campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Bounced</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xl font-bold">{displayStats.bounced}</p>
                      <p className="text-xs text-muted-foreground">{displayStats.bounceRate}% bounce rate</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Unsubscribed</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xl font-bold">{displayStats.unsubscribed}</p>
                      <p className="text-xs text-muted-foreground">After this campaign</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Complaints</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xl font-bold">{displayStats.complaints}</p>
                      <p className="text-xs text-muted-foreground">Marked as spam</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Engagement Trends</h4>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm">Subscriber Growth</span>
                        <span className="text-sm font-medium text-green-600">+{displayStats.growth.subscribers}%</span>
                      </div>
                      <Progress value={70} className="h-2" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="links" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Link Performance</CardTitle>
              <CardDescription>Most clicked links in your campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {displayStats.topLinks.map((link, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium truncate">{link.url}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-sm text-muted-foreground">
                          {link.clicks} clicks
                        </span>
                        <Progress value={link.percentage} className="flex-1 h-2" />
                        <span className="text-sm font-medium">{link.percentage}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Device Types</CardTitle>
                <CardDescription>How subscribers view your emails</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Desktop</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.deviceStats.desktop} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.deviceStats.desktop}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Mobile</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.deviceStats.mobile} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.deviceStats.mobile}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tablet</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.deviceStats.tablet} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.deviceStats.tablet}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email Clients</CardTitle>
                <CardDescription>Popular email clients among subscribers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Gmail</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.clientStats.gmail} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.clientStats.gmail}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Outlook</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.clientStats.outlook} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.clientStats.outlook}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Apple Mail</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.clientStats.apple} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.clientStats.apple}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Other</span>
                    <div className="flex items-center gap-2">
                      <Progress value={displayStats.clientStats.other} className="w-24 h-2" />
                      <span className="text-sm font-medium w-10 text-right">{displayStats.clientStats.other}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CampaignAnalytics;