import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { 
  BarChart3, TrendingUp, Calendar, Clock, Users, Award, 
  Target, Activity, Download, Filter 
} from 'lucide-react';
import { format } from 'date-fns';

interface VolunteerStats {
  totalVolunteers: number;
  activeVolunteers: number;
  totalHours: number;
  averageHoursPerVolunteer: number;
  topVolunteers: {
    id: string;
    name: string;
    hours: number;
    avatar?: string;
  }[];
  monthlyHours: {
    month: string;
    hours: number;
    volunteers: number;
  }[];
  categoryBreakdown: {
    category: string;
    hours: number;
    percentage: number;
  }[];
  retentionRate: number;
  newVolunteersThisMonth: number;
  upcomingMilestones: {
    volunteerId: string;
    name: string;
    milestone: string;
    hoursToGo: number;
  }[];
}

interface VolunteerStatisticsProps {
  volunteerId?: string | null;
}

export const VolunteerStatistics: React.FC<VolunteerStatisticsProps> = ({ volunteerId }) => {
  const [stats, setStats] = useState<VolunteerStats | null>(null);
  const [timeRange, setTimeRange] = useState('month');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, [volunteerId, timeRange]);

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // Mock data - will be replaced with actual API call
      const mockStats: VolunteerStats = {
        totalVolunteers: 156,
        activeVolunteers: 89,
        totalHours: 3420,
        averageHoursPerVolunteer: 38.4,
        topVolunteers: [
          { id: '1', name: 'Sarah Williams', hours: 200 },
          { id: '2', name: 'John Doe', hours: 120 },
          { id: '3', name: 'Jane Smith', hours: 85 },
          { id: '4', name: 'Mike Johnson', hours: 72 },
          { id: '5', name: 'Emily Davis', hours: 68 },
        ],
        monthlyHours: [
          { month: 'Jan', hours: 280, volunteers: 45 },
          { month: 'Feb', hours: 320, volunteers: 52 },
          { month: 'Mar', hours: 290, volunteers: 48 },
          { month: 'Apr', hours: 350, volunteers: 56 },
          { month: 'May', hours: 380, volunteers: 61 },
          { month: 'Jun', hours: 420, volunteers: 68 },
        ],
        categoryBreakdown: [
          { category: 'Food Distribution', hours: 1240, percentage: 36 },
          { category: 'Community Events', hours: 890, percentage: 26 },
          { category: 'Administrative', hours: 580, percentage: 17 },
          { category: 'Youth Programs', hours: 410, percentage: 12 },
          { category: 'Maintenance', hours: 300, percentage: 9 },
        ],
        retentionRate: 78,
        newVolunteersThisMonth: 12,
        upcomingMilestones: [
          { volunteerId: '1', name: 'John Doe', milestone: '150 hours', hoursToGo: 30 },
          { volunteerId: '2', name: 'Jane Smith', milestone: '100 hours', hoursToGo: 15 },
          { volunteerId: '3', name: 'Mike Johnson', milestone: '50 hours', hoursToGo: 8 },
        ],
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportStatistics = () => {
    console.log('Exporting statistics...');
    // Implement export logic
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading statistics...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>No statistics available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Volunteer Statistics</h3>
          <p className="text-sm text-gray-600">
            {volunteerId ? 'Individual volunteer statistics' : 'Organization-wide volunteer metrics'}
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportStatistics}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Volunteers</p>
                <p className="text-2xl font-bold">{stats.totalVolunteers}</p>
                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  +{stats.newVolunteersThisMonth} this month
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Volunteers</p>
                <p className="text-2xl font-bold">{stats.activeVolunteers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((stats.activeVolunteers / stats.totalVolunteers) * 100)}% of total
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Hours</p>
                <p className="text-2xl font-bold">{stats.totalHours.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Avg: {stats.averageHoursPerVolunteer}h/volunteer
                </p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Retention Rate</p>
                <p className="text-2xl font-bold">{stats.retentionRate}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  6-month retention
                </p>
              </div>
              <Target className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5" />
              Top Volunteers
            </CardTitle>
            <CardDescription>Most active volunteers this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topVolunteers.map((volunteer, index) => (
                <div key={volunteer.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{volunteer.name}</p>
                      <p className="text-sm text-gray-500">{volunteer.hours} hours</p>
                    </div>
                  </div>
                  {index === 0 && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      Top Volunteer
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Category Breakdown
            </CardTitle>
            <CardDescription>Hours by volunteer category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.categoryBreakdown.map((category) => (
                <div key={category.category}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{category.category}</span>
                    <span className="text-sm text-gray-600">{category.hours}h ({category.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Monthly Trend
          </CardTitle>
          <CardDescription>Volunteer hours and participation over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.monthlyHours.map((month) => (
              <div key={month.month} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium w-12">{month.month}</span>
                  <div className="w-48 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${(month.hours / 500) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {month.hours}h • {month.volunteers} volunteers
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {stats.upcomingMilestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5" />
              Upcoming Milestones
            </CardTitle>
            <CardDescription>Volunteers approaching hour milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.upcomingMilestones.map((milestone) => (
                <div key={milestone.volunteerId} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{milestone.name}</p>
                    <p className="text-sm text-gray-500">
                      {milestone.hoursToGo} hours away from {milestone.milestone}
                    </p>
                  </div>
                  <Badge variant="outline">{milestone.milestone}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};