import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Calendar, Clock, MapPin, Users, Phone, Mail } from 'lucide-react';
import { EventWithDetails, EventRegistration } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';

interface BookNewEventModalProps {
  open: boolean;
  onClose: () => void;
  events: EventWithDetails[];
  onSuccess: (registration: EventRegistration) => void;
}

const BookNewEventModal: React.FC<BookNewEventModalProps> = ({
  open,
  onClose,
  events,
  onSuccess
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [numberOfAttendees, setNumberOfAttendees] = useState<number>(1);
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [emergencyContact, setEmergencyContact] = useState({
    name: '',
    phone: '',
    relationship: ''
  });
  const [waiverSigned, setWaiverSigned] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const availableEvents = events.filter(event =>
    new Date(event.eventDate) >= new Date() &&
    event.currentAttendees < event.maxAttendees
  );

  const selectedEvent = events.find(event => event.id === selectedEventId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEventId || !emergencyContact.name || !emergencyContact.phone || !waiverSigned) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and sign the waiver.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Implement actual API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const newRegistration: EventRegistration = {
        id: `reg_${Date.now()}`,
        userId: 'user1', // In real app, get from auth context
        eventId: selectedEventId,
        registeredDate: new Date().toISOString(),
        status: 'registered',
        numberOfAttendees,
        specialRequests: specialRequests || undefined,
        emergencyContact,
        waiverSigned
      };

      onSuccess(newRegistration);
      onClose();
      
      // Reset form
      setSelectedEventId('');
      setNumberOfAttendees(1);
      setSpecialRequests('');
      setEmergencyContact({ name: '', phone: '', relationship: '' });
      setWaiverSigned(false);

      toast({
        title: "Registration Successful",
        description: "You have been successfully registered for the event."
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "There was an error processing your registration. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Register for Event</DialogTitle>
          <DialogDescription>
            Choose an event and provide your registration details
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event Selection */}
          <div className="space-y-4">
            <Label htmlFor="event-select">Select Event *</Label>
            <Select value={selectedEventId} onValueChange={setSelectedEventId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an event" />
              </SelectTrigger>
              <SelectContent>
                {availableEvents.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title} - {new Date(event.eventDate).toLocaleDateString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Selected Event Details */}
          {selectedEvent && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{selectedEvent.title}</CardTitle>
                <CardDescription>{selectedEvent.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(selectedEvent.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedEvent.time}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedEvent.location}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {selectedEvent.currentAttendees}/{selectedEvent.maxAttendees} registered
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline">{selectedEvent.category}</Badge>
                  {selectedEvent.cost === 0 && <Badge variant="secondary">Free</Badge>}
                </div>

                {selectedEvent.requirements.length > 0 && (
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm font-medium mb-1">Requirements:</p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {selectedEvent.requirements.map((req, index) => (
                        <li key={index}>• {req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Registration Details */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="attendees">Number of Attendees *</Label>
              <Input
                id="attendees"
                type="number"
                min="1"
                max="10"
                value={numberOfAttendees}
                onChange={(e) => setNumberOfAttendees(Number(e.target.value))}
                required
              />
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Emergency Contact *</Label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="emergency-name">Full Name *</Label>
                <Input
                  id="emergency-name"
                  value={emergencyContact.name}
                  onChange={(e) => setEmergencyContact(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="emergency-phone">Phone Number *</Label>
                <Input
                  id="emergency-phone"
                  type="tel"
                  value={emergencyContact.phone}
                  onChange={(e) => setEmergencyContact(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="emergency-relationship">Relationship *</Label>
              <Select 
                value={emergencyContact.relationship}
                onValueChange={(value) => setEmergencyContact(prev => ({ ...prev, relationship: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spouse">Spouse</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="child">Child</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Special Requests */}
          <div className="space-y-2">
            <Label htmlFor="special-requests">Special Requests or Accommodations</Label>
            <Textarea
              id="special-requests"
              placeholder="Any special accommodations, dietary restrictions, or other requests..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              rows={3}
            />
          </div>

          {/* Waiver Agreement */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="waiver"
                checked={waiverSigned}
                onCheckedChange={(checked) => setWaiverSigned(checked as boolean)}
              />
              <Label 
                htmlFor="waiver" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the terms and conditions and sign the liability waiver *
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              By checking this box, you acknowledge that you have read and agree to our liability waiver and understand the risks associated with this event.
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register for Event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookNewEventModal;