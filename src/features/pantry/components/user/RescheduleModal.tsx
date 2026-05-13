import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { Label } from '@/shared/components/ui/label';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/shared/lib/utils';
import { PantryRegistration, PantryService } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';

interface RescheduleModalProps {
  open: boolean;
  onClose: () => void;
  registration: PantryRegistration | null;
  services: PantryService[];
  onSuccess: (registrationId: string) => void;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({
  open,
  onClose,
  registration,
  services,
  onSuccess
}) => {
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);
  const [newTimeSlotId, setNewTimeSlotId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  if (!registration) return null;

  const service = services.find(s => s.id === registration.serviceId);
  const availableTimeSlots = service?.timeSlots || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newDate || !newTimeSlotId) {
      toast({
        title: "Error",
        description: "Please select both a new date and time slot",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Implement actual reschedule
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      onSuccess(registration.id);
      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reschedule appointment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setNewDate(undefined);
      setNewTimeSlotId('');
      onClose();
    }
  };

  const isDateAvailable = (date: Date) => {
    if (!service) return false;
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    return service.availableDays.includes(dayName) && date >= new Date();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Change your {service?.name} appointment to a new date and time.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Appointment Info */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-semibold">Current Appointment</h4>
            <p className="text-sm text-muted-foreground">
              {service?.name} on {new Date(registration.appointmentDate).toLocaleDateString()}
            </p>
          </div>

          {/* New Date Selection */}
          <div className="space-y-2">
            <Label>New Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !newDate && "text-muted-foreground"
                  )}
                  disabled={isLoading}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {newDate ? (
                    format(newDate, "PPP")
                  ) : (
                    <span>Pick a new date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={newDate}
                  onSelect={setNewDate}
                  disabled={(date) => !isDateAvailable(date)}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            {service && (
              <p className="text-xs text-muted-foreground">
                Available days: {service.availableDays.join(', ')}
              </p>
            )}
          </div>

          {/* New Time Slot Selection */}
          {newDate && (
            <div className="space-y-2">
              <Label htmlFor="newTimeSlot">New Time Slot *</Label>
              <Select
                value={newTimeSlotId}
                onValueChange={setNewTimeSlotId}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a new time slot" />
                </SelectTrigger>
                <SelectContent>
                  {availableTimeSlots.map((slot) => (
                    <SelectItem key={slot.id} value={slot.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{slot.startTime} - {slot.endTime}</span>
                        <span className="text-muted-foreground ml-4">
                          ({slot.currentParticipants}/{slot.maxParticipants} booked)
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Rescheduling..." : "Reschedule"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleModal;