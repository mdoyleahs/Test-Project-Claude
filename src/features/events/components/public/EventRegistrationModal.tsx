import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useToast } from '@/shared/hooks/use-toast';
import { useAuth } from '@/app/providers/AuthContext';
import { useCreateEventRegistration } from '../../hooks/useEvents';
import { Event } from '../../types';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

interface EventRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
}

const EventRegistrationModal: React.FC<EventRegistrationModalProps> = ({
  isOpen,
  onClose,
  event
}) => {
  const [numberOfAttendees, setNumberOfAttendees] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const createRegistration = useCreateEventRegistration(user?.id || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!event || !user) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to register for events.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await createRegistration.mutateAsync({
        eventId: event.id,
        status: 'registered',
        numberOfAttendees: numberOfAttendees
      });

      toast({
        title: "Registration successful!",
        description: `You have been registered for ${event.title} with ${numberOfAttendees} ${numberOfAttendees === 1 ? 'attendee' : 'attendees'}.`
      });

      setNumberOfAttendees(1);
      onClose();
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to register for event';
      toast({
        title: "Registration failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!event) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Register for Event</DialogTitle>
          <DialogDescription>
            Confirm your registration for this event
          </DialogDescription>
        </DialogHeader>

        {/* Event Details Summary */}
        <div className="border rounded-lg p-4 space-y-3 bg-muted/50">
          <h3 className="font-semibold text-lg">{event.title}</h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{formatDate(event.eventDate)}</span>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{formatTime(event.startTime, event.endTime)}</span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{event.location}</span>
            </div>

            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{event.spotsRemaining} spots remaining</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm">
            <p className="text-blue-900 dark:text-blue-100">
              You are registering as <strong>{user?.firstName} {user?.lastName}</strong>
            </p>
          </div>

          {/* Number of Attendees */}
          <div className="space-y-2">
            <Label htmlFor="numberOfAttendees">Number of Attendees *</Label>
            <Input
              id="numberOfAttendees"
              type="number"
              min="1"
              max={event.spotsRemaining}
              value={numberOfAttendees}
              onChange={(e) => setNumberOfAttendees(parseInt(e.target.value) || 1)}
              required
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              How many people will be attending? (Maximum: {event.spotsRemaining})
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || event.isFull}>
              {isSubmitting ? 'Registering...' : event.isFull ? 'Event Full' : 'Confirm Registration'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EventRegistrationModal;