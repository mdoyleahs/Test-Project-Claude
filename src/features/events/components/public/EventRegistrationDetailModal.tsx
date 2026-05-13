import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Separator } from '@/shared/components/ui/separator';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Calendar, Clock, MapPin, Users, X, AlertCircle, Edit2, Check } from 'lucide-react';
import type { EventRegistration } from '../../types';

interface EventRegistrationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  registration: EventRegistration | null;
  onCancel: (registration: EventRegistration) => void;
  onUpdateAttendees: (registration: EventRegistration, newCount: number) => void;
  isCanceling: boolean;
  isUpdating: boolean;
}

const EventRegistrationDetailModal: React.FC<EventRegistrationDetailModalProps> = ({
  isOpen,
  onClose,
  registration,
  onCancel,
  onUpdateAttendees,
  isCanceling,
  isUpdating
}) => {
  const [isEditingAttendees, setIsEditingAttendees] = useState(false);
  const [attendeeCount, setAttendeeCount] = useState(1);

  useEffect(() => {
    if (registration) {
      setAttendeeCount(registration.numberOfAttendees);
      setIsEditingAttendees(false);
    }
  }, [registration]);

  if (!registration) return null;

  const { event } = registration;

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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'community':
        return 'bg-blue-500';
      case 'holiday':
        return 'bg-purple-500';
      case 'educational':
        return 'bg-green-500';
      case 'sports':
        return 'bg-orange-500';
      case 'volunteer':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleCancel = () => {
    if (window.confirm(`Are you sure you want to cancel your registration for "${event.title}"?`)) {
      onCancel(registration);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Event Registration Details</DialogTitle>
          <DialogDescription>
            View your registration details and manage your attendance
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Image */}
          {event.image && (
            <div className="w-full h-48 rounded-lg overflow-hidden bg-gray-100">
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Event Title and Category */}
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <h3 className="text-xl font-semibold">{event.title}</h3>
              <Badge className={getCategoryColor(event.category)}>
                {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
              </Badge>
            </div>
            {event.description && (
              <p className="text-muted-foreground">{event.description}</p>
            )}
          </div>

          <Separator />

          {/* Event Details */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase">Event Information</h4>

            <div className="grid gap-3">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Date</p>
                  <p className="text-sm text-muted-foreground">{formatDate(event.eventDate)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Time</p>
                  <p className="text-sm text-muted-foreground">
                    {formatTime(event.startTime, event.endTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Location</p>
                  <p className="text-sm text-muted-foreground">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Capacity</p>
                  <p className="text-sm text-muted-foreground">
                    {event.currentAttendees} / {event.maxAttendees} attendees
                    {event.spotsRemaining > 0 && (
                      <span className="ml-2 text-green-600">
                        ({event.spotsRemaining} spots remaining)
                      </span>
                    )}
                    {event.isFull && (
                      <span className="ml-2 text-red-600">(Event Full)</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Registration Details */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase">Your Registration</h4>

            <div className="bg-muted/50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Registration Date:</span>
                <span className="text-sm text-muted-foreground">
                  {new Date(registration.registeredDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Status:</span>
                <Badge variant={registration.status === 'registered' ? 'default' : 'secondary'}>
                  {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                </Badge>
              </div>

              {/* Number of Attendees */}
              {registration.status === 'registered' && !event.isPast && (
                <div className="pt-2 border-t">
                  <Label htmlFor="attendeeCount" className="text-sm font-medium mb-2 block">
                    Number of Attendees
                  </Label>
                  {isEditingAttendees ? (
                    <div className="flex gap-2">
                      <Input
                        id="attendeeCount"
                        type="number"
                        min="1"
                        max={event.spotsRemaining + registration.numberOfAttendees}
                        value={attendeeCount}
                        onChange={(e) => setAttendeeCount(parseInt(e.target.value) || 1)}
                        className="flex-1"
                        disabled={isUpdating}
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          onUpdateAttendees(registration, attendeeCount);
                          setIsEditingAttendees(false);
                        }}
                        disabled={isUpdating || attendeeCount === registration.numberOfAttendees}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setAttendeeCount(registration.numberOfAttendees);
                          setIsEditingAttendees(false);
                        }}
                        disabled={isUpdating}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        {registration.numberOfAttendees} {registration.numberOfAttendees === 1 ? 'attendee' : 'attendees'}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setIsEditingAttendees(true)}
                      >
                        <Edit2 className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Maximum: {event.spotsRemaining + registration.numberOfAttendees} available spots
                  </p>
                </div>
              )}

              {registration.status !== 'registered' && (
                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Number of Attendees:</span>
                    <span className="text-sm text-muted-foreground">
                      {registration.numberOfAttendees} {registration.numberOfAttendees === 1 ? 'attendee' : 'attendees'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Cancellation Notice */}
            {registration.status === 'registered' && (
              <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Cancellation Policy</p>
                  <p className="mt-1">
                    If you need to cancel your registration, please do so as soon as possible to allow others to attend.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Close
            </Button>
            {registration.status === 'registered' && !event.isPast && (
              <Button
                variant="destructive"
                onClick={handleCancel}
                disabled={isCanceling}
                className="flex-1"
              >
                <X className="h-4 w-4 mr-2" />
                {isCanceling ? 'Canceling...' : 'Cancel Registration'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventRegistrationDetailModal;
