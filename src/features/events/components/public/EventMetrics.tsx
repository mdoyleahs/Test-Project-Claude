import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Progress } from '@/shared/components/ui/progress';
import { Calendar, Users, Clock, Trophy, TrendingUp } from 'lucide-react';
import { EventRegistration, EventWithDetails } from '../../types';

interface EventMetricsProps {
  registrations: EventRegistration[];
  events: EventWithDetails[];
}

const EventMetrics: React.FC<EventMetricsProps> = ({ registrations, events }) => {
  const getEventInfo = (eventId: string) => {
    return events.find(event => event.id === eventId);
  };

  // Calculate metrics
  const totalRegistrations = registrations.length;
  const attendedEvents = registrations.filter(reg => reg.status === 'attended').length;
  const cancelledEvents = registrations.filter(reg => reg.status === 'cancelled').length;
  const noShowEvents = registrations.filter(reg => reg.status === 'no_show').length;
  const totalAttendees = registrations.reduce((sum, reg) => sum + reg.numberOfAttendees, 0);
  
  const attendanceRate = totalRegistrations > 0 ? (attendedEvents / totalRegistrations) * 100 : 0;
  const averageGroupSize = totalRegistrations > 0 ? totalAttendees / totalRegistrations : 0;

  // Category breakdown
  const categoryStats = events.reduce((stats, event) => {
    const eventRegistrations = registrations.filter(reg => reg.eventId === event.id);
    if (eventRegistrations.length > 0) {
      stats[event.category] = (stats[event.category] || 0) + eventRegistrations.length;
    }
    return stats;
  }, {} as Record<string, number>);

  // Monthly activity (simplified for demo)
  const monthlyActivity = registrations.reduce((months, reg) => {
    const month = new Date(reg.registeredDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    months[month] = (months[month] || 0) + 1;
    return months;
  }, {} as Record<string, number>);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'community': return 'bg-blue-500';
      case 'holiday': return 'bg-red-500';
      case 'educational': return 'bg-green-500';
      case 'sports': return 'bg-orange-500';
      case 'volunteer': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Event Metrics</h3>
        <p className="text-sm text-muted-foreground">
          Your event participation statistics and insights
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRegistrations}</div>
            <p className="text-xs text-muted-foreground">
              Events registered for
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {attendedEvents} of {totalRegistrations} events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Attendees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees}</div>
            <p className="text-xs text-muted-foreground">
              People in your groups
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Group Size</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageGroupSize.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              People per registration
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Registration Status */}
        <Card>
          <CardHeader>
            <CardTitle>Registration Status</CardTitle>
            <CardDescription>Breakdown of your event registrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Attended</span>
                <span className="font-medium">{attendedEvents}</span>
              </div>
              <Progress value={(attendedEvents / totalRegistrations) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Cancelled</span>
                <span className="font-medium">{cancelledEvents}</span>
              </div>
              <Progress value={(cancelledEvents / totalRegistrations) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>No Show</span>
                <span className="font-medium">{noShowEvents}</span>
              </div>
              <Progress value={(noShowEvents / totalRegistrations) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Event Categories */}
        <Card>
          <CardHeader>
            <CardTitle>Event Categories</CardTitle>
            <CardDescription>Types of events you've participated in</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(categoryStats).map(([category, count]) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getCategoryColor(category)}`} />
                  <span className="text-sm capitalize">{category}</span>
                </div>
                <Badge variant="secondary">{count}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Activity</CardTitle>
          <CardDescription>Your event registration activity over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(monthlyActivity).map(([month, count]) => (
              <div key={month} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{month}</span>
                  <span className="font-medium">{count} registrations</span>
                </div>
                <Progress value={(count / Math.max(...Object.values(monthlyActivity))) * 100} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest event interactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {registrations
              .sort((a, b) => new Date(b.registeredDate).getTime() - new Date(a.registeredDate).getTime())
              .slice(0, 5)
              .map((registration) => {
                const event = getEventInfo(registration.eventId);
                if (!event) return null;

                return (
                  <div key={registration.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${getCategoryColor(event.category)}`} />
                      <div>
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(registration.registeredDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {registration.status}
                    </Badge>
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EventMetrics;