import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog';
import { Calendar, Clock, MapPin, Edit, Trash2, Users, Phone, Mail } from 'lucide-react';
import { EventRegistration, EventWithDetails } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';
import RescheduleEventModal from './RescheduleEventModal';

interface CurrentEventRegistrationsProps {
  registrations: EventRegistration[];
  events: EventWithDetails[];
  onReschedule: (registrationId: string) => void;
  onCancel: (registrationId: string) => void;
}

const CurrentEventRegistrations: React.FC<CurrentEventRegistrationsProps> = ({
  registrations,
  events,
  onReschedule,
  onCancel
}) => {
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<EventRegistration | null>(null);
  const { toast } = useToast();

  const getEventInfo = (eventId: string) => {
    return events.find(event => event.id === eventId);
  };

  const handleReschedule = (registration: EventRegistration) => {
    setSelectedRegistration(registration);
    setShowRescheduleModal(true);
  };

  const handleCancelRegistration = async (registrationId: string) => {
    try {
      // TODO: Implement actual cancellation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onCancel(registrationId);
      toast({
        title: "Registration Cancelled",
        description: "Your event registration has been cancelled successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel registration. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'registered': return 'default';
      case 'attended': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'no_show': return 'outline';
      default: return 'secondary';
    }
  };

  const getDaysUntilEvent = (eventDate: string) => {
    const today = new Date();
    const event = new Date(eventDate);
    const diffTime = event.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (registrations.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Current Registrations</h3>
          <p className="text-muted-foreground mb-6">
            You don't have any upcoming event registrations at the moment.
          </p>
          <Button>
            <Calendar className="h-4 w-4 mr-2" />
            Register for Event
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Current Registrations</h3>
        <p className="text-sm text-muted-foreground">
          Manage your upcoming event registrations
        </p>
      </div>

      <div className="space-y-4">
        {registrations.map((registration) => {
          const event = getEventInfo(registration.eventId);
          const daysUntil = getDaysUntilEvent(event?.date || '');
          
          if (!event) return null;
          
          return (
            <Card key={registration.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {event.description}
                    </CardDescription>
                    <div className="mt-2">
                      <Badge variant="outline" className="mr-2">
                        {event.category}
                      </Badge>
                      {event.cost === 0 && (
                        <Badge variant="secondary">Free</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusColor(registration.status)}>
                      {registration.status}
                    </Badge>
                    {daysUntil <= 3 && daysUntil > 0 && (
                      <Badge variant="outline">
                        {daysUntil} days
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Event Details */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {new Date(event.eventDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{event.startTime} - {event.endTime}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div>{event.location}</div>
                        {event.address && <div className="text-muted-foreground">{event.address}</div>}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>Attendees: {registration.numberOfAttendees}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{event.contactPhone}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{event.contactEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="bg-muted p-3 rounded-md">
                  <p className="text-sm font-medium mb-1">Emergency Contact</p>
                  <p className="text-sm text-muted-foreground">
                    {registration.emergencyContact.name} ({registration.emergencyContact.relationship}) - {registration.emergencyContact.phone}
                  </p>
                </div>

                {/* Special Requests */}
                {registration.specialRequests && (
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm">
                      <span className="font-medium">Special Requests: </span>
                      {registration.specialRequests}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="border-t pt-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {daysUntil > 0 ? (
                      `${daysUntil} days until event`
                    ) : daysUntil === 0 ? (
                      "Event is today!"
                    ) : (
                      `${Math.abs(daysUntil)} days overdue`
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleReschedule(registration)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Reschedule
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel Registration</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to cancel your registration for {event.title} on{' '}
                            {new Date(event.eventDate).toLocaleDateString()}?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep Registration</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleCancelRegistration(registration.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Cancel Registration
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <RescheduleEventModal
        open={showRescheduleModal}
        onClose={() => {
          setShowRescheduleModal(false);
          setSelectedRegistration(null);
        }}
        registration={selectedRegistration}
        events={events}
        onSuccess={(registrationId) => {
          setShowRescheduleModal(false);
          setSelectedRegistration(null);
          onReschedule(registrationId);
          toast({
            title: "Registration Rescheduled",
            description: "Your event registration has been successfully rescheduled."
          });
        }}
      />
    </div>
  );
};

export default CurrentEventRegistrations;