import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar as CalendarIcon, Clock, MapPin, Users } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/shared/lib/utils';
import { PantryService } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';

interface BookNewAppointmentModalProps {
  open: boolean;
  onClose: () => void;
  services: PantryService[];
  onSuccess: () => void;
}

const BookNewAppointmentModal: React.FC<BookNewAppointmentModalProps> = ({
  open,
  onClose,
  services,
  onSuccess
}) => {
  const [formData, setFormData] = useState({
    serviceId: '',
    appointmentDate: undefined as Date | undefined,
    timeSlotId: '',
    householdSize: 1,
    specialRequests: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const selectedService = services.find(s => s.id === formData.serviceId);
  const availableTimeSlots = selectedService?.timeSlots || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.serviceId || !formData.appointmentDate || !formData.timeSlotId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Implement actual appointment booking
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      toast({
        title: "Appointment Booked",
        description: "Your pantry appointment has been successfully scheduled!"
      });
      
      // Reset form
      setFormData({
        serviceId: '',
        appointmentDate: undefined,
        timeSlotId: '',
        householdSize: 1,
        specialRequests: ''
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to book appointment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({
        serviceId: '',
        appointmentDate: undefined,
        timeSlotId: '',
        householdSize: 1,
        specialRequests: ''
      });
      onClose();
    }
  };

  const isDateAvailable = (date: Date) => {
    if (!selectedService) return false;
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    return selectedService.availableDays.includes(dayName) && date >= new Date();
  };

  const getServiceTypeColor = (type: string) => {
    switch (type) {
      case 'food': return 'bg-green-100 text-green-800';
      case 'clothing': return 'bg-blue-100 text-blue-800';
      case 'household': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Book Pantry Appointment</DialogTitle>
          <DialogDescription>
            Schedule your visit to one of our pantry services. All appointments are free.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Service Selection */}
          <div className="space-y-2">
            <Label htmlFor="service">Select Service *</Label>
            <Select
              value={formData.serviceId}
              onValueChange={(value) => {
                setFormData(prev => ({ 
                  ...prev, 
                  serviceId: value, 
                  timeSlotId: '', 
                  appointmentDate: undefined 
                }));
              }}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a pantry service" />
              </SelectTrigger>
              <SelectContent>
                {services.map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    <div className="flex items-center gap-2">
                      <span>{service.name}</span>
                      <Badge className={getServiceTypeColor(service.type)}>
                        {service.type}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Service Details */}
          {selectedService && (
            <div className="bg-muted p-4 rounded-lg space-y-3">
              <h4 className="font-semibold">{selectedService.name}</h4>
              <p className="text-sm text-muted-foreground">{selectedService.description}</p>
              
              <div className="grid gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedService.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <span>Available: {selectedService.availableDays.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Contact: {selectedService.contactPerson} - {selectedService.contactPhone}</span>
                </div>
              </div>

              {selectedService.requirements.length > 0 && (
                <div>
                  <h5 className="font-medium text-sm">Requirements:</h5>
                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                    {selectedService.requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Date Selection */}
          {selectedService && (
            <div className="space-y-2">
              <Label>Appointment Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.appointmentDate && "text-muted-foreground"
                    )}
                    disabled={isLoading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.appointmentDate ? (
                      format(formData.appointmentDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.appointmentDate}
                    onSelect={(date) => setFormData(prev => ({ ...prev, appointmentDate: date }))}
                    disabled={(date) => !isDateAvailable(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Available days: {selectedService.availableDays.join(', ')}
              </p>
            </div>
          )}

          {/* Time Slot Selection */}
          {selectedService && formData.appointmentDate && (
            <div className="space-y-2">
              <Label htmlFor="timeSlot">Time Slot *</Label>
              <Select
                value={formData.timeSlotId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, timeSlotId: value }))}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a time slot" />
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

          {/* Household Size */}
          <div className="space-y-2">
            <Label htmlFor="householdSize">Household Size *</Label>
            <Input
              id="householdSize"
              type="number"
              min="1"
              max="20"
              value={formData.householdSize}
              onChange={(e) => setFormData(prev => ({ ...prev, householdSize: parseInt(e.target.value) || 1 }))}
              disabled={isLoading}
            />
          </div>

          {/* Special Requests */}
          <div className="space-y-2">
            <Label htmlFor="specialRequests">Special Requests</Label>
            <Textarea
              id="specialRequests"
              placeholder="Any special dietary needs, clothing sizes, or other requests..."
              value={formData.specialRequests}
              onChange={(e) => setFormData(prev => ({ ...prev, specialRequests: e.target.value }))}
              disabled={isLoading}
              rows={3}
            />
          </div>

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
              {isLoading ? "Booking..." : "Book Appointment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookNewAppointmentModal;