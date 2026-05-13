import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, Clock, Users, TrendingUp, Award, Heart } from 'lucide-react';
import { VolunteerMetrics } from '../../types';

interface VolunteerMetricsProps {
  metrics: VolunteerMetrics;
  upcomingOpportunities: any[];
  yearsVolunteering: number;
}

const VolunteerMetricsComponent: React.FC<VolunteerMetricsProps> = ({ metrics, upcomingOpportunities, yearsVolunteering: propYearsVolunteering }) => {
  // Calculate volunteer anniversary details
  const anniversaryDate = new Date(metrics.anniversaryDate);
  const today = new Date();
  const yearsVolunteering = today.getFullYear() - anniversaryDate.getFullYear();
  const monthsVolunteering = ((today.getFullYear() - anniversaryDate.getFullYear()) * 12) + 
                             (today.getMonth() - anniversaryDate.getMonth());

  // Calculate progress towards next milestone
  const nextMilestone = Math.ceil(metrics.totalHours / 50) * 50;
  const milestoneProgress = (metrics.totalHours / nextMilestone) * 100;

  // Calculate average hours per opportunity
  const avgHoursPerOpportunity = metrics.totalOpportunities > 0 ? 
    (metrics.totalHours / metrics.totalOpportunities).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalHours}</div>
            <p className="text-xs text-muted-foreground">
              Personal volunteer hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Household Hours</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.householdTotalHours}</div>
            <p className="text-xs text-muted-foreground">
              Combined family impact
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anniversary</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{propYearsVolunteering}</div>
            <p className="text-xs text-muted-foreground">
              {propYearsVolunteering === 1 ? 'Year' : 'Years'} volunteering
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingOpportunities.length}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled opportunities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Volunteer Journey */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-500" />
            Your Volunteer Journey
          </CardTitle>
          <CardDescription>Celebrating your commitment to service</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-lg">Anniversary Date</h4>
                <p className="text-2xl font-bold text-primary">
                  {anniversaryDate.toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {yearsVolunteering} years and {monthsVolunteering % 12} months of service
                </p>
              </div>
              
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Total Opportunities</h4>
                <p className="text-2xl font-bold text-purple-600">{metrics.totalOpportunities}</p>
                <p className="text-sm text-muted-foreground">
                  Average {avgHoursPerOpportunity} hours per opportunity
                </p>
              </div>
              
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default VolunteerMetricsComponent;