import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { EventRegistration, EventWithDetails } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';

interface RescheduleEventModalProps {
  open: boolean;
  onClose: () => void;
  registration: EventRegistration | null;
  events: EventWithDetails[];
  onSuccess: (registrationId: string) => void;
}

const RescheduleEventModal: React.FC<RescheduleEventModalProps> = ({
  open,
  onClose,
  registration,
  events,
  onSuccess
}) => {
  const [newEventId, setNewEventId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const currentEvent = registration ? events.find(e => e.id === registration.eventId) : null;
  
  const availableEvents = events.filter(event =>
    event.id !== registration?.eventId &&
    new Date(event.eventDate) >= new Date() &&
    event.currentAttendees < event.maxAttendees
  );

  const selectedNewEvent = events.find(event => event.id === newEventId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newEventId || !registration) {
      toast({
        title: "Please Select an Event",
        description: "You must select a new event to reschedule to.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Implement actual API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      onSuccess(registration.id);
      onClose();
      setNewEventId('');

      toast({
        title: "Event Rescheduled",
        description: "Your registration has been successfully moved to the new event."
      });
    } catch (error) {
      toast({
        title: "Reschedule Failed",
        description: "There was an error rescheduling your event. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!registration || !currentEvent) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Reschedule Event Registration</DialogTitle>
          <DialogDescription>
            Move your registration to a different event
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Event */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Current Registration</Label>
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="text-lg">{currentEvent.title}</CardTitle>
                <CardDescription>{currentEvent.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(currentEvent.eventDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{currentEvent.startTime} - {currentEvent.endTime}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{currentEvent.location}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>Your group: {registration.numberOfAttendees} attendees</span>
                  </div>
                </div>
                
                <Badge variant="outline">{currentEvent.category}</Badge>
              </CardContent>
            </Card>
          </div>

          {/* New Event Selection */}
          <div className="space-y-4">
            <Label htmlFor="new-event">Select New Event *</Label>
            {availableEvents.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    No alternative events are currently available for rescheduling.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Select value={newEventId} onValueChange={setNewEventId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a new event" />
                </SelectTrigger>
                <SelectContent>
                  {availableEvents.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title} - {new Date(event.eventDate).toLocaleDateString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Selected New Event Details */}
          {selectedNewEvent && (
            <div className="space-y-3">
              <Label className="text-base font-medium">New Event Details</Label>
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-lg">{selectedNewEvent.title}</CardTitle>
                  <CardDescription>{selectedNewEvent.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {new Date(selectedNewEvent.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedNewEvent.time}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedNewEvent.location}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {selectedNewEvent.currentAttendees}/{selectedNewEvent.maxAttendees} registered
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{selectedNewEvent.category}</Badge>
                    {selectedNewEvent.cost === 0 && <Badge variant="secondary">Free</Badge>}
                  </div>

                  {selectedNewEvent.requirements.length > 0 && (
                    <div className="bg-white p-3 rounded-md border">
                      <p className="text-sm font-medium mb-1">Requirements:</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {selectedNewEvent.requirements.map((req, index) => (
                          <li key={index}>• {req}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Important Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> Rescheduling will move your entire registration (including all {registration.numberOfAttendees} attendees) to the new event. Your emergency contact information and special requests will be transferred as well.
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || !newEventId || availableEvents.length === 0}
            >
              {isSubmitting ? 'Rescheduling...' : 'Confirm Reschedule'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleEventModal;