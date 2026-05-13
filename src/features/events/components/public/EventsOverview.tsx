import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Button } from '@/shared/components/ui/button';
import { Calendar, Plus, TrendingUp, MapPin, Clock, Eye, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthContext';
import { useGetUserRegistrations, useUpdateEventRegistration } from '../../hooks/useEvents';
import { useToast } from '@/shared/hooks/use-toast';
import type { EventRegistration } from '../../types';
import EventRegistrationDetailModal from './EventRegistrationDetailModal';

const EventsOverview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedRegistration, setSelectedRegistration] = useState<EventRegistration | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Fetch user registrations
  const { data: registrationsData, isLoading } = useGetUserRegistrations(user?.id || '', {
    enabled: !!user?.id
  });

  const updateRegistration = useUpdateEventRegistration();

  // Separate upcoming, past, and cancelled registrations
  const { upcomingRegistrations, pastRegistrations, cancelledRegistrations } = useMemo(() => {
    const registrations = registrationsData?.data || [];
    const now = new Date();

    const upcoming = registrations.filter(reg => {
      const eventDate = new Date(reg.event.eventDate);
      return eventDate >= now && reg.status === 'registered';
    });

    const past = registrations.filter(reg => {
      const eventDate = new Date(reg.event.eventDate);
      return (eventDate < now && (reg.status === 'attended' || reg.status === 'no_show'));
    });

    const cancelled = registrations.filter(reg => {
      return reg.status === 'cancelled';
    });

    return { upcomingRegistrations: upcoming, pastRegistrations: past, cancelledRegistrations: cancelled };
  }, [registrationsData]);

  const handleViewRegistration = (registration: EventRegistration) => {
    setSelectedRegistration(registration);
    setIsDetailModalOpen(true);
  };

  const handleCancelRegistration = async (registration: EventRegistration) => {
    try {
      await updateRegistration.mutateAsync({
        id: registration.id,
        status: 'cancelled'
      });
      toast({
        title: "Registration cancelled",
        description: `Your registration for ${registration.event.title} has been cancelled.`
      });
      setIsDetailModalOpen(false);
    } catch (error: any) {
      toast({
        title: "Failed to cancel registration",
        description: error?.message || 'An error occurred',
        variant: "destructive"
      });
    }
  };

  const handleUpdateAttendees = async (registration: EventRegistration, newCount: number) => {
    try {
      await updateRegistration.mutateAsync({
        id: registration.id,
        numberOfAttendees: newCount
      });
      toast({
        title: "Attendee count updated",
        description: `Updated to ${newCount} ${newCount === 1 ? 'attendee' : 'attendees'}.`
      });
    } catch (error: any) {
      toast({
        title: "Failed to update attendee count",
        description: error?.message || 'An error occurred',
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (startTime: string, endTime: string) => {
    const formatSingleTime = (time: string) => {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    };
    return `${formatSingleTime(startTime)} - ${formatSingleTime(endTime)}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading your event registrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Events</h2>
          <p className="text-muted-foreground">
            View your event registrations and browse upcoming events
          </p>
        </div>
        <Button onClick={() => navigate('/events')}>
          <Plus className="h-4 w-4 mr-2" />
          Browse Events
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingRegistrations.length}</div>
            <p className="text-xs text-muted-foreground">
              Events you're registered for
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Events Attended</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastRegistrations.length}</div>
            <p className="text-xs text-muted-foreground">
              Completed events this year
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="current" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="current">Current Registrations</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          <TabsTrigger value="history">Event History</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-4">
          {upcomingRegistrations.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  You don't have any upcoming event registrations.
                </p>
                <div className="text-center mt-4">
                  <Button onClick={() => navigate('/events')}>Browse Events</Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {upcomingRegistrations.map((registration) => (
                <Card key={registration.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{registration.event.title}</CardTitle>
                        <CardDescription>
                          Registered on {new Date(registration.registeredDate).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewRegistration(registration)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {registration.event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {registration.event.description}
                        </p>
                      )}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {formatDate(registration.event.eventDate)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="h-4 w-4 mr-2" />
                          {formatTime(registration.event.startTime, registration.event.endTime)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {registration.event.location}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Users className="h-4 w-4 mr-2" />
                          {registration.numberOfAttendees} {registration.numberOfAttendees === 1 ? 'attendee' : 'attendees'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="space-y-4">
          {cancelledRegistrations.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No cancelled registrations found.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {cancelledRegistrations.map((registration) => (
                <Card key={registration.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{registration.event.title}</CardTitle>
                        <CardDescription>
                          Cancelled on {new Date(registration.registeredDate).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewRegistration(registration)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {registration.event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {registration.event.description}
                        </p>
                      )}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {formatDate(registration.event.eventDate)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="h-4 w-4 mr-2" />
                          {formatTime(registration.event.startTime, registration.event.endTime)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {registration.event.location}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Users className="h-4 w-4 mr-2" />
                          {registration.numberOfAttendees} {registration.numberOfAttendees === 1 ? 'attendee' : 'attendees'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {pastRegistrations.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No event history found.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pastRegistrations.map((registration) => (
                <Card key={registration.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{registration.event.title}</CardTitle>
                        <CardDescription>
                          {registration.status === 'attended' && 'Attended'}
                          {registration.status === 'no_show' && 'No Show'}
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewRegistration(registration)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {registration.event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {registration.event.description}
                        </p>
                      )}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {formatDate(registration.event.eventDate)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="h-4 w-4 mr-2" />
                          {formatTime(registration.event.startTime, registration.event.endTime)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {registration.event.location}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Users className="h-4 w-4 mr-2" />
                          {registration.numberOfAttendees} {registration.numberOfAttendees === 1 ? 'attendee' : 'attendees'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Registration Detail Modal */}
      <EventRegistrationDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        registration={selectedRegistration}
        onCancel={handleCancelRegistration}
        onUpdateAttendees={handleUpdateAttendees}
        isCanceling={updateRegistration.isPending}
        isUpdating={updateRegistration.isPending}
      />
    </div>
  );
};

export default EventsOverview;