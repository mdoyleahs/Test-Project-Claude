import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { cn } from '@/shared/lib/utils';
import { format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Calendar as CalendarIcon, AlertCircle, Package, Shirt } from 'lucide-react';
import { 
  getPantryAppointments, 
  getPantrySettings, 
  createPantryAppointment, 
  PantryAppointment, 
  PantrySettings 
} from '@/data/mockPantryData';
import { toast } from '@/shared/hooks/use-toast';

interface PantryAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingAppointment?: PantryAppointment | null;
}

const PantryAppointmentModal: React.FC<PantryAppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingAppointment,
}) => {
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userPhone: '',
    userAddress: '',
    householdSize: 1,
    pantryType: 'food' as 'food' | 'clothing',
    appointmentDate: new Date(),
    appointmentTime: '',
    notes: '',
  });
  
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [pantrySettings, setPantrySettings] = useState<PantrySettings[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
      if (editingAppointment) {
        setFormData({
          userName: editingAppointment.userName,
          userEmail: editingAppointment.userEmail,
          userPhone: editingAppointment.userPhone,
          userAddress: editingAppointment.userAddress,
          householdSize: editingAppointment.householdSize,
          pantryType: editingAppointment.pantryType,
          appointmentDate: parseISO(editingAppointment.appointmentDate),
          appointmentTime: editingAppointment.appointmentTime,
          notes: editingAppointment.notes || '',
        });
      } else {
        // Reset form for new appointment
        setFormData({
          userName: '',
          userEmail: '',
          userPhone: '',
          userAddress: '',
          householdSize: 1,
          pantryType: 'food',
          appointmentDate: new Date(),
          appointmentTime: '',
          notes: '',
        });
      }
    }
  }, [isOpen, editingAppointment]);

  useEffect(() => {
    if (formData.appointmentDate && formData.pantryType) {
      generateAvailableTimeSlots();
    }
  }, [formData.appointmentDate, formData.pantryType]);

  const loadSettings = () => {
    const settings = getPantrySettings();
    setPantrySettings(settings);
  };

  const generateAvailableTimeSlots = () => {
    const settings = pantrySettings.find(s => s.pantryType === formData.pantryType);
    if (!settings) return;

    const dayOfWeek = formData.appointmentDate.getDay();
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
    
    if (!settings.operatingDays.includes(dayName)) {
      setAvailableTimeSlots([]);
      return;
    }

    const appointments = getPantryAppointments().filter(apt => 
      apt.pantryType === formData.pantryType &&
      apt.appointmentDate === format(formData.appointmentDate, 'yyyy-MM-dd') &&
      apt.status === 'scheduled'
    );

    const slots: string[] = [];
    const [openHour, openMinute] = settings.openTime.split(':').map(Number);
    const [closeHour, closeMinute] = settings.closeTime.split(':').map(Number);
    
    const openTimeMinutes = openHour * 60 + openMinute;
    const closeTimeMinutes = closeHour * 60 + closeMinute;
    
    for (let time = openTimeMinutes; time < closeTimeMinutes; time += settings.appointmentDuration) {
      const hour = Math.floor(time / 60);
      const minute = time % 60;
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      
      const slotsAtTime = appointments.filter(apt => apt.appointmentTime === timeStr).length;
      if (slotsAtTime < settings.maxAppointmentsPerSlot) {
        slots.push(timeStr);
      }
    }
    
    setAvailableTimeSlots(slots);
  };

  const checkAppointmentLimits = (): boolean => {
    const settings = pantrySettings.find(s => s.pantryType === formData.pantryType);
    if (!settings || settings.appointmentLimits.limitPeriod === 'none') {
      return true;
    }

    const appointments = getPantryAppointments().filter(apt => 
      apt.userEmail === formData.userEmail &&
      apt.pantryType === formData.pantryType &&
      apt.status === 'scheduled'
    );

    const appointmentDate = formData.appointmentDate;
    let relevantAppointments: PantryAppointment[] = [];

    if (settings.appointmentLimits.limitPeriod === 'week') {
      const weekStart = startOfWeek(appointmentDate, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(appointmentDate, { weekStartsOn: 0 });
      
      relevantAppointments = appointments.filter(apt => {
        const aptDate = parseISO(apt.appointmentDate);
        return isWithinInterval(aptDate, { start: weekStart, end: weekEnd });
      });

      if (relevantAppointments.length >= settings.appointmentLimits.maxPerWeek) {
        setValidationError(`This guest has reached the maximum of ${settings.appointmentLimits.maxPerWeek} ${formData.pantryType} pantry appointment(s) per week.`);
        return false;
      }
    } else if (settings.appointmentLimits.limitPeriod === 'month') {
      const monthStart = startOfMonth(appointmentDate);
      const monthEnd = endOfMonth(appointmentDate);
      
      relevantAppointments = appointments.filter(apt => {
        const aptDate = parseISO(apt.appointmentDate);
        return isWithinInterval(aptDate, { start: monthStart, end: monthEnd });
      });

      if (relevantAppointments.length >= settings.appointmentLimits.maxPerMonth) {
        setValidationError(`This guest has reached the maximum of ${settings.appointmentLimits.maxPerMonth} ${formData.pantryType} pantry appointment(s) per month.`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.userName || !formData.userEmail || !formData.userPhone || !formData.userAddress) {
      setValidationError('Please fill in all required fields.');
      return;
    }

    if (!formData.appointmentTime) {
      setValidationError('Please select an appointment time.');
      return;
    }

    if (formData.householdSize < 1) {
      setValidationError('Household size must be at least 1.');
      return;
    }

    // Check appointment limits
    if (!editingAppointment && !checkAppointmentLimits()) {
      return;
    }

    // Create the appointment
    const appointmentData = {
      userId: `user-${Date.now()}`,
      userName: formData.userName,
      userEmail: formData.userEmail,
      userPhone: formData.userPhone,
      userAddress: formData.userAddress,
      householdSize: formData.householdSize,
      pantryType: formData.pantryType,
      appointmentDate: format(formData.appointmentDate, 'yyyy-MM-dd'),
      appointmentTime: formData.appointmentTime,
      duration: pantrySettings.find(s => s.pantryType === formData.pantryType)?.appointmentDuration || 30,
      status: 'scheduled' as const,
      notes: formData.notes || undefined,
    };

    createPantryAppointment(appointmentData);
    
    toast({
      title: 'Appointment Created',
      description: `Appointment for ${formData.userName} has been scheduled successfully.`,
    });

    onSave();
    onClose();
  };

  const isDateDisabled = (date: Date) => {
    const dayOfWeek = date.getDay();
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
    const settings = pantrySettings.find(s => s.pantryType === formData.pantryType);
    
    if (!settings) return true;
    
    return !settings.operatingDays.includes(dayName) || date < new Date(new Date().setHours(0, 0, 0, 0));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingAppointment ? 'Edit Appointment' : 'Create New Pantry Appointment'}
          </DialogTitle>
          <DialogDescription>
            Schedule a pantry appointment for a guest. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {validationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="pantry-type">Pantry Type *</Label>
              <Select
                value={formData.pantryType}
                onValueChange={(value) => setFormData({ ...formData, pantryType: value as 'food' | 'clothing' })}
              >
                <SelectTrigger id="pantry-type" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Food Pantry
                    </div>
                  </SelectItem>
                  <SelectItem value="clothing">
                    <div className="flex items-center gap-2">
                      <Shirt className="h-4 w-4" />
                      Clothing Pantry
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="household-size">Household Size *</Label>
              <Input
                id="household-size"
                type="number"
                min="1"
                value={formData.householdSize}
                onChange={(e) => setFormData({ ...formData, householdSize: parseInt(e.target.value) || 1 })}
                className="mt-1"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guest-name">Guest Name *</Label>
              <Input
                id="guest-name"
                value={formData.userName}
                onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="guest-email">Email Address *</Label>
              <Input
                id="guest-email"
                type="email"
                value={formData.userEmail}
                onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                className="mt-1"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guest-phone">Phone Number *</Label>
              <Input
                id="guest-phone"
                type="tel"
                value={formData.userPhone}
                onChange={(e) => setFormData({ ...formData, userPhone: e.target.value })}
                className="mt-1"
                placeholder="(XXX) XXX-XXXX"
                required
              />
            </div>

            <div>
              <Label htmlFor="guest-address">Address *</Label>
              <Input
                id="guest-address"
                value={formData.userAddress}
                onChange={(e) => setFormData({ ...formData, userAddress: e.target.value })}
                className="mt-1"
                placeholder="123 Main St, City, ST 12345"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Appointment Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal mt-1",
                      !formData.appointmentDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.appointmentDate ? format(formData.appointmentDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.appointmentDate}
                    onSelect={(date) => date && setFormData({ ...formData, appointmentDate: date, appointmentTime: '' })}
                    disabled={isDateDisabled}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="appointment-time">Appointment Time *</Label>
              <Select
                value={formData.appointmentTime}
                onValueChange={(value) => setFormData({ ...formData, appointmentTime: value })}
                disabled={availableTimeSlots.length === 0}
              >
                <SelectTrigger id="appointment-time" className="mt-1">
                  <SelectValue placeholder={availableTimeSlots.length === 0 ? "No slots available" : "Select time"} />
                </SelectTrigger>
                <SelectContent>
                  {availableTimeSlots.map(slot => (
                    <SelectItem key={slot} value={slot}>
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="mt-1"
              rows={3}
              placeholder="Any special requirements or notes..."
            />
          </div>

          {pantrySettings.find(s => s.pantryType === formData.pantryType)?.appointmentLimits.limitPeriod !== 'none' && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {formData.pantryType === 'food' ? 'Food' : 'Clothing'} pantry appointments are limited to{' '}
                {pantrySettings.find(s => s.pantryType === formData.pantryType)?.appointmentLimits.limitPeriod === 'week'
                  ? `${pantrySettings.find(s => s.pantryType === formData.pantryType)?.appointmentLimits.maxPerWeek} per week`
                  : `${pantrySettings.find(s => s.pantryType === formData.pantryType)?.appointmentLimits.maxPerMonth} per month`
                }.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {editingAppointment ? 'Update Appointment' : 'Create Appointment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PantryAppointmentModal;