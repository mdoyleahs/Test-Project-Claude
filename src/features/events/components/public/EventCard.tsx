import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { Event } from '../../types';

interface EventCardProps {
  event: Event;
  onRegister: (eventId: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onRegister }) => {
  const { user } = useAuth();
  const isFullyBooked = event.currentAttendees >= event.maxAttendees;
  const spotsRemaining = event.maxAttendees - event.currentAttendees;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'community': return 'bg-blue-100 text-blue-800';
      case 'holiday': return 'bg-red-100 text-red-800';
      case 'educational': return 'bg-green-100 text-green-800';
      case 'sports': return 'bg-orange-100 text-orange-800';
      case 'volunteer': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
    // Convert "09:00" to "9:00 AM"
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
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.image || '/placeholder-event.jpg'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <Badge
          className={`absolute top-3 right-3 ${getCategoryColor(event.category)}`}
        >
          {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
        </Badge>
      </div>

      <CardHeader>
        <CardTitle className="line-clamp-2">{event.title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {event.description || 'No description available'}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-primary" />
            <span>{formatDate(event.eventDate)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span>{formatTime(event.startTime, event.endTime)}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <span>{event.location}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-primary" />
            <span>
              {event.currentAttendees} / {event.maxAttendees} registered
              {!isFullyBooked && (
                <span className="text-muted-foreground ml-1">
                  ({spotsRemaining} spots left)
                </span>
              )}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          onClick={() => onRegister(event.id)}
          disabled={isFullyBooked}
          className="w-full"
          variant={isFullyBooked ? "secondary" : "default"}
        >
          {isFullyBooked ? "Event Full" : user ? "Register Now" : "Sign in to Register"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EventCard;