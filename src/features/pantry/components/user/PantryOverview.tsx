import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Plus, Package, Calendar, TrendingUp, Clock, MapPin } from 'lucide-react';
import { mockPantryRegistrations, mockPantryServices, mockPantryMetrics } from '@/data/mockPantry';

import CurrentRegistrations from './CurrentRegistrations';
import PantryHistory from './PantryHistory';
import BookNewAppointmentModal from './BookNewAppointmentModal';

const PantryOverview: React.FC = () => {
  const [activeTab, setActiveTab] = useState('current');
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Mock current user ID
  const currentUserId = 'user-1';

  // Get user's registrations
  const userRegistrations = mockPantryRegistrations.filter(reg => reg.userId === currentUserId);
  
  // Separate current and past registrations
  const currentRegistrations = userRegistrations.filter(reg => 
    reg.status === 'scheduled' && new Date(reg.appointmentDate) >= new Date()
  );
  
  const pastRegistrations = userRegistrations.filter(reg => 
    reg.status === 'completed' || reg.status === 'cancelled' || 
    (reg.status === 'scheduled' && new Date(reg.appointmentDate) < new Date())
  );

  // Calculate next appointment
  const nextAppointment = currentRegistrations
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0];

  const getServiceInfo = (serviceId: string) => {
    return mockPantryServices.find(service => service.id === serviceId);
  };

  const getTimeSlotInfo = (serviceId: string, timeSlotId: string) => {
    const service = getServiceInfo(serviceId);
    return service?.timeSlots.find(slot => slot.id === timeSlotId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pantry Services</h1>
          <p className="text-muted-foreground">
            Manage your pantry appointments and view your history
          </p>
        </div>
        <Button onClick={() => setShowBookingModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Book Appointment
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentRegistrations.length}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled appointments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPantryMetrics.totalVisits}</div>
            <p className="text-xs text-muted-foreground">
              Pantry visits completed
            </p>
          </CardContent>
        </Card>

      </div>

      {/* Next Appointment Card */}
      {nextAppointment && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Next Appointment
            </CardTitle>
            <CardDescription>Your upcoming pantry visit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-semibold text-lg">
                      {getServiceInfo(nextAppointment.serviceId)?.name}
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(nextAppointment.appointmentDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {getTimeSlotInfo(nextAppointment.serviceId, nextAppointment.timeSlotId)?.startTime} - 
                        {getTimeSlotInfo(nextAppointment.serviceId, nextAppointment.timeSlotId)?.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {getServiceInfo(nextAppointment.serviceId)?.location}
                      </span>
                    </div>
                  </div>
                </div>
                {nextAppointment.specialRequests && (
                  <div className="text-sm">
                    <span className="font-medium">Special Requests: </span>
                    <span className="text-muted-foreground">{nextAppointment.specialRequests}</span>
                  </div>
                )}
              </div>
              <Badge variant="default">
                {nextAppointment.status}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="current">Current Appointments</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-4">
          <CurrentRegistrations
            registrations={currentRegistrations}
            services={mockPantryServices}
            onReschedule={(regId) => {
              // TODO: Implement reschedule functionality
              console.log('Reschedule registration:', regId);
            }}
            onCancel={(regId) => {
              // TODO: Implement cancel functionality
              console.log('Cancel registration:', regId);
            }}
          />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <PantryHistory
            registrations={pastRegistrations}
            services={mockPantryServices}
          />
        </TabsContent>

      </Tabs>

      <BookNewAppointmentModal
        open={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        services={mockPantryServices}
        onSuccess={() => {
          setShowBookingModal(false);
          // TODO: Refresh appointments data
        }}
      />
    </div>
  );
};

export default PantryOverview;