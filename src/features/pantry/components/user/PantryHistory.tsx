import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, Clock, MapPin, Package, Search, Filter } from 'lucide-react';
import { PantryRegistration, PantryService } from '../../types';

interface PantryHistoryProps {
  registrations: PantryRegistration[];
  services: PantryService[];
}

const PantryHistory: React.FC<PantryHistoryProps> = ({ registrations, services }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const getServiceInfo = (serviceId: string) => {
    return services.find(service => service.id === serviceId);
  };

  const getTimeSlotInfo = (serviceId: string, timeSlotId: string) => {
    const service = getServiceInfo(serviceId);
    return service?.timeSlots.find(slot => slot.id === timeSlotId);
  };

  // Apply filters
  const filteredRegistrations = registrations.filter(reg => {
    const service = getServiceInfo(reg.serviceId);
    const matchesSearch = service?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service?.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || reg.status === statusFilter;
    const matchesType = typeFilter === 'all' || service?.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Sort by date (most recent first)
  const sortedRegistrations = [...filteredRegistrations].sort((a, b) => 
    new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      case 'no_show': return 'secondary';
      default: return 'outline';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'food': return 'bg-green-100 text-green-800';
      case 'clothing': return 'bg-blue-100 text-blue-800';
      case 'household': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate summary stats
  const totalCompleted = registrations.filter(reg => reg.status === 'completed').length;
  const totalCancelled = registrations.filter(reg => reg.status === 'cancelled').length;
  const totalItems = registrations
    .filter(reg => reg.itemsReceived)
    .reduce((sum, reg) => sum + (reg.itemsReceived?.reduce((itemSum, item) => itemSum + item.quantity, 0) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Completed Visits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompleted}</div>
            <p className="text-xs text-muted-foreground">Successful appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Items Received</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Total items collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {registrations.length > 0 ? Math.round((totalCancelled / registrations.length) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Of all appointments</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Pantry History</CardTitle>
              <CardDescription>
                Complete record of your pantry visits and appointments
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by service or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="no_show">No Show</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="food">Food</SelectItem>
                <SelectItem value="clothing">Clothing</SelectItem>
                <SelectItem value="household">Household</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* History List */}
          {sortedRegistrations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' 
                ? 'No matching appointments found' 
                : 'No pantry history yet'}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedRegistrations.map((registration) => {
                const service = getServiceInfo(registration.serviceId);
                const timeSlot = getTimeSlotInfo(registration.serviceId, registration.timeSlotId);
                
                return (
                  <div key={registration.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-lg">{service?.name}</h4>
                          <Badge className={getTypeColor(service?.type || '')}>
                            {service?.type}
                          </Badge>
                          <Badge variant={getStatusColor(registration.status)}>
                            {registration.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(registration.appointmentDate).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {registration.checkInTime && registration.checkOutTime ? (
                              `${registration.checkInTime} - ${registration.checkOutTime}`
                            ) : timeSlot ? (
                              `${timeSlot.startTime} - ${timeSlot.endTime}`
                            ) : 'Time not specified'}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {service?.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Items Received */}
                    {registration.itemsReceived && registration.itemsReceived.length > 0 && (
                      <div className="bg-muted p-3 rounded-md">
                        <h5 className="font-medium mb-2">Items Received:</h5>
                        <div className="grid gap-2 md:grid-cols-2">
                          {registration.itemsReceived.map((item, index) => (
                            <div key={index} className="text-sm">
                              <span className="font-medium">{item.category}: </span>
                              <span>{item.items.join(', ')} ({item.quantity} {item.unit})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Special Requests */}
                    {registration.specialRequests && (
                      <div className="text-sm">
                        <span className="font-medium">Special Requests: </span>
                        <span className="text-muted-foreground">{registration.specialRequests}</span>
                      </div>
                    )}

                    {/* Notes */}
                    {registration.notes && (
                      <div className="text-sm">
                        <span className="font-medium">Notes: </span>
                        <span className="text-muted-foreground">{registration.notes}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PantryHistory;