import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, Package, TrendingUp, Clock, DollarSign, Award } from 'lucide-react';
import { PantryMetrics, PantryRegistration, PantryService } from '../../types';

interface PantryMetricsProps {
  metrics: PantryMetrics;
  registrations: PantryRegistration[];
  services: PantryService[];
}

const PantryMetricsComponent: React.FC<PantryMetricsProps> = ({ 
  metrics, 
  registrations, 
  services 
}) => {
  // Calculate visit frequency by service type
  const visitsByType = registrations
    .filter(reg => reg.status === 'completed')
    .reduce((acc, reg) => {
      const service = services.find(s => s.id === reg.serviceId);
      if (service) {
        acc[service.type] = (acc[service.type] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

  // Calculate monthly usage pattern
  const monthlyVisits = registrations
    .filter(reg => reg.status === 'completed')
    .reduce((acc, reg) => {
      const month = new Date(reg.appointmentDate).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  // Calculate average items per visit
  const completedVisitsWithItems = registrations.filter(reg => 
    reg.status === 'completed' && reg.itemsReceived
  );
  const totalItemsFromHistory = completedVisitsWithItems.reduce((sum, reg) => 
    sum + (reg.itemsReceived?.reduce((itemSum, item) => itemSum + item.quantity, 0) || 0), 0
  );
  const avgItemsPerVisit = completedVisitsWithItems.length > 0 ? 
    Math.round(totalItemsFromHistory / completedVisitsWithItems.length) : 0;

  // Calculate progress towards next milestone
  const nextMilestone = Math.ceil(metrics.totalVisits / 10) * 10;
  const visitProgress = (metrics.totalVisits / nextMilestone) * 100;

  // Get service type colors
  const getServiceTypeColor = (type: string) => {
    switch (type) {
      case 'food': return 'bg-green-500';
      case 'clothing': return 'bg-blue-500';
      case 'household': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Impact */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-500" />
            Your Pantry Impact
          </CardTitle>
          <CardDescription>
            The support you've received from our pantry services
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{metrics.totalVisits}</div>
              <p className="text-sm text-muted-foreground">Total Visits</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{metrics.totalItemsReceived}</div>
              <p className="text-sm text-muted-foreground">Items Received</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">${metrics.householdBenefit.monthlyValue}</div>
              <p className="text-sm text-muted-foreground">Monthly Value</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 text-sm">
            <Badge variant="outline">
              Last visit: {new Date(metrics.lastVisitDate).toLocaleDateString()}
            </Badge>
            <Badge variant="outline">
              Favorite: {metrics.favoritePantryType} pantry
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Visit Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Visit Milestones
          </CardTitle>
          <CardDescription>Track your progress towards visit milestones</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Next Milestone: {nextMilestone} Visits</span>
              <span className="text-sm text-muted-foreground">
                {metrics.totalVisits} / {nextMilestone}
              </span>
            </div>
            <Progress value={visitProgress} className="h-3" />
            <div className="text-sm text-muted-foreground">
              {nextMilestone - metrics.totalVisits} more visits to reach your next milestone
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Usage Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-500" />
            Service Usage
          </CardTitle>
          <CardDescription>How you've used different pantry services</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(visitsByType).map(([type, count]) => (
            <div key={type} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getServiceTypeColor(type)}`} />
                  <span className="font-medium capitalize">{type} Pantry</span>
                </div>
                <span className="font-bold">{count} visits</span>
              </div>
              <Progress 
                value={metrics.totalVisits > 0 ? (count / metrics.totalVisits) * 100 : 0} 
                className="h-2" 
              />
            </div>
          ))}
          
          {Object.keys(visitsByType).length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              No completed visits to display
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Statistics */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              Household Benefit
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Monthly Value</span>
              <span className="font-bold">${metrics.householdBenefit.monthlyValue}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Items This Month</span>
              <span className="font-bold">{metrics.householdBenefit.itemsThisMonth}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Frequency This Year</span>
              <span className="font-bold">{metrics.householdBenefit.frequencyThisYear} visits</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Avg Items per Visit</span>
              <span className="font-bold">{avgItemsPerVisit}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Usage Pattern
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm">
              <span className="font-medium">Most Active Month:</span>
              <span className="ml-2">
                {Object.entries(monthlyVisits).length > 0 
                  ? Object.entries(monthlyVisits)
                      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'
                  : 'None'}
              </span>
            </div>
            
            <div className="text-sm">
              <span className="font-medium">Average Monthly Visits:</span>
              <span className="ml-2">
                {Object.values(monthlyVisits).length > 0 
                  ? Math.round(Object.values(monthlyVisits).reduce((a, b) => a + b, 0) / Object.values(monthlyVisits).length)
                  : 0}
              </span>
            </div>
            
            <div className="text-sm">
              <span className="font-medium">Upcoming Appointments:</span>
              <span className="ml-2 font-bold text-blue-600">
                {metrics.upcomingAppointments}
              </span>
            </div>

            <div className="text-sm">
              <span className="font-medium">Total Items Lifetime:</span>
              <span className="ml-2 font-bold text-green-600">
                {metrics.totalItemsReceived}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PantryMetricsComponent;