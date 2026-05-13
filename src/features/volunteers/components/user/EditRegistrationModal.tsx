import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Users, Calendar, Clock, MapPin } from 'lucide-react';
import { VolunteerOpportunity } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';

interface EditRegistrationModalProps {
  open: boolean;
  onClose: () => void;
  opportunity: VolunteerOpportunity | null;
  onSuccess: () => void;
}

interface Attendee {
  id: string;
  name: string;
  isCurrentUser: boolean;
  isSelected: boolean;
}

const EditRegistrationModal: React.FC<EditRegistrationModalProps> = ({
  open,
  onClose,
  opportunity,
  onSuccess
}) => {
  const { toast } = useToast();
  
  // Mock household members + current user
  const [attendees, setAttendees] = useState<Attendee[]>([
    { id: 'user-1', name: 'John Johnson', isCurrentUser: true, isSelected: true },
    { id: 'hm-1', name: 'Sarah Johnson', isCurrentUser: false, isSelected: true },
    { id: 'hm-2', name: 'Emma Johnson', isCurrentUser: false, isSelected: true },
    { id: 'hm-3', name: 'Michael Johnson', isCurrentUser: false, isSelected: false }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAttendeeToggle = (attendeeId: string) => {
    setAttendees(prev => prev.map(attendee => 
      attendee.id === attendeeId 
        ? { ...attendee, isSelected: !attendee.isSelected }
        : attendee
    ));
  };

  const handleSave = async () => {
    const selectedAttendees = attendees.filter(a => a.isSelected);
    
    if (selectedAttendees.length === 0) {
      toast({
        title: "No Attendees Selected",
        description: "Please select at least one attendee for this opportunity.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      toast({
        title: "Registration Updated",
        description: `Updated attendees for ${opportunity?.title}.`
      });

      onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update registration. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!opportunity) return null;

  const selectedCount = attendees.filter(a => a.isSelected).length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Registration</DialogTitle>
          <DialogDescription>
            Update who will attend this volunteer opportunity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Opportunity Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{opportunity.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid gap-2 md:grid-cols-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {new Date(opportunity.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{opportunity.startTime} - {opportunity.endTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{opportunity.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Min Age: {opportunity.minimumAge}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendee Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Select Attendees</h3>
              <Badge variant="outline">
                {selectedCount} selected
              </Badge>
            </div>

            <div className="space-y-3">
              {attendees.map((attendee) => (
                <div 
                  key={attendee.id}
                  className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleAttendeeToggle(attendee.id)}
                >
                  <Checkbox
                    checked={attendee.isSelected}
                    onChange={() => handleAttendeeToggle(attendee.id)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{attendee.name}</span>
                      {attendee.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs">You</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {attendee.isCurrentUser ? 'Primary registrant' : 'Household member'}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {selectedCount === 0 && (
              <p className="text-sm text-destructive">
                Please select at least one attendee to continue.
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={isSubmitting || selectedCount === 0}
            >
              {isSubmitting ? 'Updating...' : 'Update Registration'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditRegistrationModal;