import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { ChevronLeft, ChevronRight, Calendar, Clock, User, Package, Shirt, Phone, Mail } from 'lucide-react';
import { getPantryAppointments, PantryAppointment } from '@/data/mockPantryData';
import { format, startOfWeek, endOfWeek, addDays, addWeeks, subWeeks, isSameDay, parseISO, setHours, setMinutes } from 'date-fns';

interface TimeSlot {
  time: string;
  appointments: PantryAppointment[];
}

interface DaySchedule {
  date: Date;
  slots: TimeSlot[];
}

const PantryCalendarView = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [appointments, setAppointments] = useState<PantryAppointment[]>([]);
  const [weekSchedule, setWeekSchedule] = useState<DaySchedule[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<PantryAppointment | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [pantryTypeFilter, setPantryTypeFilter] = useState<'all' | 'food' | 'clothing'>('all');

  useEffect(() => {
    loadAppointments();
  }, []);

  useEffect(() => {
    generateWeekSchedule();
  }, [currentWeek, appointments, pantryTypeFilter]);

  const loadAppointments = () => {
    const data = getPantryAppointments();
    setAppointments(data);
  };

  const generateTimeSlots = (): string[] => {
    const slots: string[] = [];
    for (let hour = 14; hour < 18; hour++) {
      for (let minute = 0; minute < 60; minute += 10) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const generateWeekSchedule = () => {
    const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 });
    const schedule: DaySchedule[] = [];
    const timeSlots = generateTimeSlots();

    for (let day = 0; day < 7; day++) {
      const currentDate = addDays(weekStart, day);
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      
      const daySlots: TimeSlot[] = timeSlots.map(time => ({
        time,
        appointments: appointments.filter(apt => {
          if (pantryTypeFilter !== 'all' && apt.pantryType !== pantryTypeFilter) {
            return false;
          }
          return apt.appointmentDate === dateStr && apt.appointmentTime === time;
        }),
      }));

      schedule.push({
        date: currentDate,
        slots: daySlots,
      });
    }

    setWeekSchedule(schedule);
  };

  const handlePreviousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1));
  };

  const handleNextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1));
  };

  const handleCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  const handleAppointmentClick = (appointment: PantryAppointment) => {
    setSelectedAppointment(appointment);
    setIsDetailDialogOpen(true);
  };

  const getStatusColor = (status: PantryAppointment['status']) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'no-show':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPantryColor = (type: 'food' | 'clothing') => {
    return type === 'food' ? 'bg-orange-50' : 'bg-purple-50';
  };

  const isOperatingDay = (date: Date) => {
    const dayOfWeek = date.getDay();
    return dayOfWeek === 2 || dayOfWeek === 4; // Tuesday or Thursday
  };

  const isOperatingHour = (time: string) => {
    const hour = parseInt(time.split(':')[0]);
    const minute = parseInt(time.split(':')[1]);
    
    // Food pantry: 2:00 PM - 4:50 PM
    // Clothing pantry: 2:00 PM - 5:00 PM
    if (hour < 14 || hour >= 17) return false;
    if (hour === 16 && minute > 50 && pantryTypeFilter === 'food') return false;
    
    return true;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Weekly Calendar View</CardTitle>
              <CardDescription>
                Week of {format(startOfWeek(currentWeek, { weekStartsOn: 0 }), 'MMM dd')} - {format(endOfWeek(currentWeek, { weekStartsOn: 0 }), 'MMM dd, yyyy')}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={pantryTypeFilter} onValueChange={(value) => setPantryTypeFilter(value as typeof pantryTypeFilter)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Pantries</SelectItem>
                  <SelectItem value="food">Food Pantry</SelectItem>
                  <SelectItem value="clothing">Clothing Pantry</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={handlePreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={handleCurrentWeek}>
                Today
              </Button>
              <Button variant="outline" size="icon" onClick={handleNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="min-w-[1200px]">
              {/* Header with days */}
              <div className="grid grid-cols-8 gap-2 mb-2">
                <div className="font-medium text-sm text-muted-foreground p-2">Time</div>
                {weekSchedule.map((day, index) => (
                  <div
                    key={index}
                    className={`font-medium text-sm p-2 text-center rounded-t ${
                      isSameDay(day.date, new Date()) ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    } ${!isOperatingDay(day.date) ? 'opacity-50' : ''}`}
                  >
                    <div>{format(day.date, 'EEE')}</div>
                    <div className="text-lg">{format(day.date, 'dd')}</div>
                  </div>
                ))}
              </div>

              {/* Time slots grid */}
              <div className="border rounded-lg overflow-hidden">
                {generateTimeSlots().map((timeSlot, timeIndex) => {
                  if (!isOperatingHour(timeSlot)) return null;
                  
                  return (
                    <div key={timeSlot} className={`grid grid-cols-8 ${timeIndex % 2 === 0 ? 'bg-background' : 'bg-muted/20'}`}>
                      <div className="p-2 text-sm font-medium border-r">{timeSlot}</div>
                      {weekSchedule.map((day, dayIndex) => {
                        const slot = day.slots.find(s => s.time === timeSlot);
                        const isOperating = isOperatingDay(day.date);
                        
                        return (
                          <div
                            key={`${dayIndex}-${timeSlot}`}
                            className={`p-1 border-r min-h-[60px] ${!isOperating ? 'bg-gray-50' : ''}`}
                          >
                            {isOperating && slot && slot.appointments.map((apt, aptIndex) => (
                              <div
                                key={apt.id}
                                className={`mb-1 p-1 rounded border cursor-pointer hover:shadow-md transition-shadow ${getStatusColor(apt.status)} ${getPantryColor(apt.pantryType)}`}
                                onClick={() => handleAppointmentClick(apt)}
                              >
                                <div className="flex items-center gap-1">
                                  {apt.pantryType === 'food' ? (
                                    <Package className="h-3 w-3" />
                                  ) : (
                                    <Shirt className="h-3 w-3" />
                                  )}
                                  <span className="text-xs font-medium truncate">
                                    {apt.userName.split(' ')[0]}
                                  </span>
                                </div>
                                <div className="text-xs opacity-75 truncate">
                                  {apt.duration}min
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>
              <Badge className="bg-green-100 text-green-800">Completed</Badge>
              <Badge className="bg-gray-100 text-gray-800">Cancelled</Badge>
              <Badge className="bg-red-100 text-red-800">No Show</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Type:</span>
              <div className="flex items-center gap-1">
                <Package className="h-4 w-4" />
                <span className="text-sm">Food</span>
              </div>
              <div className="flex items-center gap-1">
                <Shirt className="h-4 w-4" />
                <span className="text-sm">Clothing</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appointment Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {selectedAppointment.pantryType === 'food' ? (
                  <Package className="h-5 w-5" />
                ) : (
                  <Shirt className="h-5 w-5" />
                )}
                <span className="font-medium capitalize">
                  {selectedAppointment.pantryType} Pantry Appointment
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Guest Name</div>
                  <div className="flex items-center gap-2 mt-1">
                    <User className="h-4 w-4" />
                    <span>{selectedAppointment.userName}</span>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <Badge className={`mt-1 ${getStatusColor(selectedAppointment.status)}`}>
                    {selectedAppointment.status}
                  </Badge>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Date & Time</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4" />
                    <span>{format(parseISO(selectedAppointment.appointmentDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-4 w-4" />
                    <span>{selectedAppointment.appointmentTime} ({selectedAppointment.duration} minutes)</span>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Contact</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="h-4 w-4" />
                    <span className="text-sm">{selectedAppointment.userEmail}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4" />
                    <span className="text-sm">{selectedAppointment.userPhone}</span>
                  </div>
                </div>
              </div>
              
              {selectedAppointment.notes && (
                <div>
                  <div className="text-sm text-muted-foreground">Notes</div>
                  <p className="mt-1 text-sm">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PantryCalendarView;