
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { toast } from '@/shared/hooks/use-toast';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: 'food' | 'clothing';
  serviceName: string;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, serviceType, serviceName }) => {
  const { isAuthenticated, user } = useAuth();
  const [step, setStep] = useState<'calendar' | 'time' | 'form' | 'confirmation'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [guestInfo, setGuestInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    householdSize: 1,
    streetAddress: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: ''
  });

  const serviceDuration = serviceType === 'food' ? 10 : 30;
  const timeSlots = serviceType === 'food' 
    ? ['2:00 PM', '2:10 PM', '2:20 PM', '2:30 PM', '2:40 PM', '2:50 PM', '3:00 PM', '3:10 PM', '3:20 PM', '3:30 PM', '3:40 PM', '3:50 PM', '4:00 PM', '4:10 PM', '4:20 PM', '4:30 PM', '4:40 PM', '4:50 PM']
    : ['2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'];

  const getTuesThursdays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const currentDate = new Date(year, month, day);
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek === 2 || dayOfWeek === 4) { // Tuesday = 2, Thursday = 4
        days.push(currentDate);
      }
    }
    return days;
  };

  const availableDays = getTuesThursdays(currentMonth);

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setStep('time');
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    if (isAuthenticated) {
      handleBooking();
    } else {
      setStep('form');
    }
  };

  const handleBooking = () => {
    const fullAddress = `${guestInfo.streetAddress}${guestInfo.addressLine2 ? ', ' + guestInfo.addressLine2 : ''}, ${guestInfo.city}, ${guestInfo.state} ${guestInfo.zipCode}`;
    
    const appointmentData = {
      service: serviceName,
      date: selectedDate?.toLocaleDateString(),
      time: selectedTime,
      duration: serviceDuration,
      ...(isAuthenticated 
        ? { 
            firstName: user?.firstName,
            lastName: user?.lastName,
            email: user?.email || '',
            householdSize: 1 // Default for authenticated users, could be pulled from profile
          } 
        : {
            firstName: guestInfo.firstName,
            lastName: guestInfo.lastName,
            email: guestInfo.email,
            phone: guestInfo.phone,
            householdSize: guestInfo.householdSize,
            address: fullAddress,
            streetAddress: guestInfo.streetAddress,
            addressLine2: guestInfo.addressLine2,
            city: guestInfo.city,
            state: guestInfo.state,
            zipCode: guestInfo.zipCode
          })
    };

    // Here you would normally send appointmentData to your backend
    console.log('Appointment booked:', appointmentData);

    toast({
      title: "Appointment Booked!",
      description: `Your ${serviceName.toLowerCase()} appointment is scheduled for ${selectedDate?.toLocaleDateString()} at ${selectedTime}.`,
    });

    setStep('confirmation');
  };

  const handleGuestBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestInfo.firstName || !guestInfo.lastName || !guestInfo.email || !guestInfo.phone || 
        !guestInfo.streetAddress || !guestInfo.city || !guestInfo.state || 
        !guestInfo.zipCode || guestInfo.householdSize < 1) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }
    handleBooking();
  };

  const resetModal = () => {
    setStep('calendar');
    setSelectedDate(null);
    setSelectedTime('');
    setGuestInfo({ 
      firstName: '', 
      lastName: '',
      email: '', 
      phone: '', 
      householdSize: 1,
      streetAddress: '',
      addressLine2: '',
      city: '',
      state: '',
      zipCode: ''
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetModal}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary">
            Book {serviceName} Appointment
          </DialogTitle>
        </DialogHeader>

        {step === 'calendar' && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-gray-600 mb-2">Select a date for your appointment</p>
              <p className="text-sm text-gray-500">Available Tuesdays & Thursdays, 2:00 PM - 5:00 PM</p>
            </div>

            <Card className="bg-primary text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth('prev')}
                    className="text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <h3 className="text-xl font-semibold">{formatMonthYear(currentMonth)}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth('next')}
                    className="text-white hover:bg-white/20"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {availableDays.map((date, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      onClick={() => handleDateSelect(date)}
                      className="w-full text-white hover:bg-white/20 justify-start"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      {date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'time' && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-gray-600 mb-2">
                Select a time for {selectedDate?.toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-500">
                {serviceName} appointments are {serviceDuration} minutes long
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {timeSlots.map((time) => (
                <Button
                  key={time}
                  variant="outline"
                  onClick={() => handleTimeSelect(time)}
                  className="h-12 flex items-center justify-center space-x-2"
                >
                  <Clock className="h-4 w-4" />
                  <span>{time}</span>
                </Button>
              ))}
            </div>

            <Button
              variant="ghost"
              onClick={() => setStep('calendar')}
              className="w-full"
            >
              ← Back to Calendar
            </Button>
          </div>
        )}

        {step === 'form' && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-gray-600 mb-2">Please provide your information</p>
              <p className="text-sm text-gray-500">
                Appointment: {selectedDate?.toLocaleDateString()} at {selectedTime}
              </p>
            </div>

            <form onSubmit={handleGuestBooking} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium mb-2">First Name *</label>
                  <Input
                    value={guestInfo.firstName}
                    onChange={(e) => setGuestInfo(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="First name"
                    required
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium mb-2">Last Name *</label>
                  <Input
                    value={guestInfo.lastName}
                    onChange={(e) => setGuestInfo(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Last name"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium mb-2">
                    Household Size * 
                    <span className="text-xs font-normal text-gray-500 ml-1">
                      (Total people in household)
                    </span>
                  </label>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <Input
                      type="number"
                      min="1"
                      value={guestInfo.householdSize}
                      onChange={(e) => setGuestInfo(prev => ({ ...prev, householdSize: parseInt(e.target.value) || 1 }))}
                      placeholder="Number of people"
                      required
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium mb-2">Phone Number *</label>
                  <Input
                    type="tel"
                    value={guestInfo.phone}
                    onChange={(e) => setGuestInfo(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="(XXX) XXX-XXXX"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email Address *</label>
                <Input
                  type="email"
                  value={guestInfo.email}
                  onChange={(e) => setGuestInfo(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email address"
                  required
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">Address Information</h4>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Street Address *</label>
                  <Input
                    value={guestInfo.streetAddress}
                    onChange={(e) => setGuestInfo(prev => ({ ...prev, streetAddress: e.target.value }))}
                    placeholder="123 Main Street"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Address Line 2 (Optional)</label>
                  <Input
                    value={guestInfo.addressLine2}
                    onChange={(e) => setGuestInfo(prev => ({ ...prev, addressLine2: e.target.value }))}
                    placeholder="Apartment, suite, unit, etc."
                  />
                </div>

                <div className="grid grid-cols-6 gap-4">
                  <div className="col-span-3">
                    <label className="block text-sm font-medium mb-2">City *</label>
                    <Input
                      value={guestInfo.city}
                      onChange={(e) => setGuestInfo(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="Kansas City"
                      required
                    />
                  </div>

                  <div className="col-span-1">
                    <label className="block text-sm font-medium mb-2">State *</label>
                    <Select
                      value={guestInfo.state}
                      onValueChange={(value) => setGuestInfo(prev => ({ ...prev, state: value }))}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="State" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="KS">KS</SelectItem>
                        <SelectItem value="MO">MO</SelectItem>
                        <SelectItem value="AR">AR</SelectItem>
                        <SelectItem value="IA">IA</SelectItem>
                        <SelectItem value="IL">IL</SelectItem>
                        <SelectItem value="NE">NE</SelectItem>
                        <SelectItem value="OK">OK</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">ZIP Code *</label>
                    <Input
                      value={guestInfo.zipCode}
                      onChange={(e) => setGuestInfo(prev => ({ ...prev, zipCode: e.target.value }))}
                      placeholder="64111"
                      maxLength={5}
                      pattern="[0-9]{5}"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep('time')}
                  className="flex-1"
                >
                  ← Back
                </Button>
                <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90">
                  Book Appointment
                </Button>
              </div>
            </form>
          </div>
        )}

        {step === 'confirmation' && (
          <div className="text-center space-y-6">
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-green-800 mb-4">Appointment Confirmed!</h3>
              <div className="space-y-2 text-green-700">
                <p><strong>Service:</strong> {serviceName}</p>
                <p><strong>Date:</strong> {selectedDate?.toLocaleDateString()}</p>
                <p><strong>Time:</strong> {selectedTime}</p>
                <p><strong>Duration:</strong> {serviceDuration} minutes</p>
                {!isAuthenticated && (
                  <p><strong>Household Size:</strong> {guestInfo.householdSize} {guestInfo.householdSize === 1 ? 'person' : 'people'}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-center space-x-2 text-gray-600">
              <MapPin className="h-4 w-4" />
              <span>1500 Central Avenue, Kansas City, KS 66102</span>
            </div>

            <Button onClick={resetModal} className="w-full bg-primary hover:bg-primary/90">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
