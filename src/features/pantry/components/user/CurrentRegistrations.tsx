import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog';
import { Calendar, Clock, MapPin, Edit, Trash2, Users } from 'lucide-react';
import { PantryRegistration, PantryService } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';
import RescheduleModal from './RescheduleModal';

interface CurrentRegistrationsProps {
  registrations: PantryRegistration[];
  services: PantryService[];
  onReschedule: (registrationId: string) => void;
  onCancel: (registrationId: string) => void;
}

const CurrentRegistrations: React.FC<CurrentRegistrationsProps> = ({
  registrations,
  services,
  onReschedule,
  onCancel
}) => {
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<PantryRegistration | null>(null);
  const { toast } = useToast();

  const getServiceInfo = (serviceId: string) => {
    return services.find(service => service.id === serviceId);
  };

  const getTimeSlotInfo = (serviceId: string, timeSlotId: string) => {
    const service = getServiceInfo(serviceId);
    return service?.timeSlots.find(slot => slot.id === timeSlotId);
  };

  const handleReschedule = (registration: PantryRegistration) => {
    setSelectedRegistration(registration);
    setShowRescheduleModal(true);
  };

  const handleCancelRegistration = async (registrationId: string) => {
    try {
      // TODO: Implement actual cancellation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onCancel(registrationId);
      toast({
        title: "Appointment Cancelled",
        description: "Your pantry appointment has been cancelled successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel appointment. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'completed': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'no_show': return 'outline';
      default: return 'secondary';
    }
  };

  const getDaysUntilAppointment = (appointmentDate: string) => {
    const today = new Date();
    const appointment = new Date(appointmentDate);
    const diffTime = appointment.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (registrations.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Current Appointments</h3>
          <p className="text-muted-foreground mb-6">
            You don't have any scheduled pantry appointments at the moment.
          </p>
          <Button>
            <Calendar className="h-4 w-4 mr-2" />
            Book New Appointment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Current Appointments</h3>
        <p className="text-sm text-muted-foreground">
          Manage your upcoming pantry visits
        </p>
      </div>

      <div className="space-y-4">
        {registrations.map((registration) => {
          const service = getServiceInfo(registration.serviceId);
          const timeSlot = getTimeSlotInfo(registration.serviceId, registration.timeSlotId);
          const daysUntil = getDaysUntilAppointment(registration.appointmentDate);
          
          return (
            <Card key={registration.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{service?.name}</CardTitle>
                    <CardDescription className="mt-2">
                      {service?.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusColor(registration.status)}>
                      {registration.status}
                    </Badge>
                    {daysUntil <= 3 && daysUntil > 0 && (
                      <Badge variant="outline">
                        {daysUntil} days
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Appointment Details */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {new Date(registration.appointmentDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{timeSlot?.startTime} - {timeSlot?.endTime}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div>{service?.location}</div>
                        <div className="text-muted-foreground">{service?.address}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>Household size: {registration.householdSize}</span>
                    </div>
                    
                    <div className="text-sm">
                      <span className="font-medium">Registered: </span>
                      <span className="text-muted-foreground">
                        {new Date(registration.registeredDate).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="text-sm">
                      <span className="font-medium">Contact: </span>
                      <span className="text-muted-foreground">
                        {service?.contactPerson} - {service?.contactPhone}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Special Requests */}
                {registration.specialRequests && (
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm">
                      <span className="font-medium">Special Requests: </span>
                      {registration.specialRequests}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="border-t pt-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {daysUntil > 0 ? (
                      `${daysUntil} days until appointment`
                    ) : daysUntil === 0 ? (
                      "Appointment is today!"
                    ) : (
                      `${Math.abs(daysUntil)} days overdue`
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleReschedule(registration)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Reschedule
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to cancel your {service?.name} appointment on{' '}
                            {new Date(registration.appointmentDate).toLocaleDateString()}? 
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep Appointment</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleCancelRegistration(registration.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Cancel Appointment
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <RescheduleModal
        open={showRescheduleModal}
        onClose={() => {
          setShowRescheduleModal(false);
          setSelectedRegistration(null);
        }}
        registration={selectedRegistration}
        services={services}
        onSuccess={(registrationId) => {
          setShowRescheduleModal(false);
          setSelectedRegistration(null);
          onReschedule(registrationId);
          toast({
            title: "Appointment Rescheduled",
            description: "Your appointment has been successfully rescheduled."
          });
        }}
      />
    </div>
  );
};

export default CurrentRegistrations;